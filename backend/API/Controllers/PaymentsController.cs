using System.ComponentModel.DataAnnotations;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Stripe;

namespace API.Controllers;

[Authorize]
public sealed class PaymentsController(
    IOrderPaymentService payments,
    UserManager<AppUser> users,
    IConfiguration configuration,
    ILogger<PaymentsController> logger) : BaseApiController
{
    [HttpGet("config")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult GetConfig()
    {
        var publishableKey = string.IsNullOrWhiteSpace(configuration["Stripe:SecretKey"])
            ? null
            : configuration["Stripe:PublishableKey"];

        return Ok(new { publishableKey });
    }

    // No amount, currency or user ID is accepted from the client.
    [HttpPost("{orderId:int}/intent")]
    public async Task<ActionResult<PaymentStartResult>> CreatePaymentIntent(
        [Range(1, int.MaxValue)] int orderId, CancellationToken cancellationToken)
    {
        var buyerId = users.GetUserId(User);
        if (string.IsNullOrWhiteSpace(buyerId))
            return Unauthorized();

        if (string.IsNullOrWhiteSpace(configuration["Stripe:SecretKey"]))
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                "Payments are temporarily unavailable.");

        try
        {
            var result = await payments.StartAsync(buyerId, orderId, cancellationToken);
            return result is null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
        catch (StripeException ex) when (ex.StripeError?.Code == "amount_too_small")
        {
            return BadRequest("The order total is below the minimum card payment.");
        }
        catch (StripeException ex)
        {
            logger.LogWarning(
                "Stripe could not start payment for order {OrderId}. Stripe status {Status}, type {Type}, code {Code}.",
                orderId, ex.HttpStatusCode, ex.StripeError?.Type, ex.StripeError?.Code);
            // Never return Stripe internals or secret keys to a client.
            return StatusCode(StatusCodes.Status502BadGateway, "Payment provider unavailable.");
        }
    }

    // Admin-only: refunds must never be initiated by an arbitrary buyer.
    [Authorize(Roles = "Admin")]
    [HttpPost("{orderId:int}/refund")]
    public async Task<ActionResult<PaymentRefundResult>> Refund(
        [Range(1, int.MaxValue)] int orderId, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(configuration["Stripe:SecretKey"]))
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                "Payments are temporarily unavailable.");
        try
        {
            var result = await payments.RefundAsync(orderId, cancellationToken);
            return result is null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
        catch (StripeException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, "Payment provider unavailable.");
        }
    }

}
