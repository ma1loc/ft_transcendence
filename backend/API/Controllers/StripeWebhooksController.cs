using System.Text.Json;
using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Stripe;

namespace API.Controllers;

// Webhook is public by design; Stripe-Signature is its authentication mechanism.
[AllowAnonymous]
public sealed class StripeWebhooksController(
    IConfiguration configuration,
    IOrderPaymentService payments,
    ILogger<StripeWebhooksController> logger) : BaseApiController
{
    [HttpPost]
    [RequestSizeLimit(65536)]
    public async Task<IActionResult> Receive(CancellationToken cancellationToken)
    {
        var secret = configuration["Stripe:WebhookSecret"];
        if (string.IsNullOrWhiteSpace(secret))
        {
            logger.LogError("Stripe webhook signing secret is not configured");
            return StatusCode(StatusCodes.Status503ServiceUnavailable);
        }

        var signature = Request.Headers["Stripe-Signature"].ToString();
        if (string.IsNullOrWhiteSpace(signature))
            return BadRequest("Missing Stripe signature.");

        string payload;
        using (var reader = new StreamReader(Request.Body))
            payload = await reader.ReadToEndAsync(cancellationToken);

        if (payload.Length > 65536)
            return StatusCode(StatusCodes.Status413PayloadTooLarge);

        try
        {
            // Must validate against the exact unmodified raw body (default 5-minute
            // timestamp tolerance). Do not trust event IDs until after this succeeds.
            EventUtility.ValidateSignature(payload, signature, secret);
        }
        catch (StripeException)
        {
            return BadRequest("Invalid Stripe signature.");
        }

        try
        {
            using var document = JsonDocument.Parse(payload);
            var root = document.RootElement;
            var eventId = root.GetProperty("id").GetString();
            var eventType = root.GetProperty("type").GetString();
            var obj = root.GetProperty("data").GetProperty("object");
            var objectType = obj.GetProperty("object").GetString();

            string? paymentIntentId = null;
            if (objectType == "payment_intent" && eventType is
                "payment_intent.succeeded" or
                "payment_intent.payment_failed" or
                "payment_intent.canceled")
            {
                paymentIntentId = obj.GetProperty("id").GetString();
            }
            else if (objectType == "charge" && eventType == "charge.refunded")
            {
                paymentIntentId = obj.TryGetProperty("payment_intent", out var id)
                    && id.ValueKind == JsonValueKind.String
                    ? id.GetString() : null;
            }
            else if (objectType == "refund" && eventType == "refund.updated")
            {
                paymentIntentId = obj.TryGetProperty("payment_intent", out var id)
                    && id.ValueKind == JsonValueKind.String
                    ? id.GetString() : null;
            }

            if (paymentIntentId is null)
                return Ok(); // Ignore unsupported/unrelated events.

            if (string.IsNullOrWhiteSpace(eventId) || string.IsNullOrWhiteSpace(eventType))
                return BadRequest("Invalid Stripe event.");

            await payments.HandleVerifiedEventAsync(
                eventId, eventType, paymentIntentId, cancellationToken);
            return Ok();
        }
        catch (JsonException)
        {
            return BadRequest("Invalid Stripe event JSON.");
        }
        catch (KeyNotFoundException)
        {
            return BadRequest("Missing Stripe event fields.");
        }
        catch (InvalidOperationException ex)
        {
            // Do not acknowledge events for orders not yet committed; Stripe will
            // retry. Do not expose database/payment details in the response.
            logger.LogWarning(ex, "Unable to apply verified Stripe webhook");
            return StatusCode(StatusCodes.Status503ServiceUnavailable);
        }
    }
}
