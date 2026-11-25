using Core.Interfaces;

namespace API.Services;

// Backstop for lost/delayed webhook deliveries. Runs only when Stripe is configured.
public sealed class StripeReconciliationWorker(
    IServiceScopeFactory scopes,
    IConfiguration configuration,
    ILogger<StripeReconciliationWorker> logger) : BackgroundService
{
    private int _lastOrderId;
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(15));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var payments = scope.ServiceProvider.GetRequiredService<IOrderPaymentService>();
                var expired = await payments.ExpireUnpaidAsync(stoppingToken);
                if (!string.IsNullOrWhiteSpace(configuration["Stripe:SecretKey"]))
                {
                    var result = await payments.ReconcileAsync(_lastOrderId, stoppingToken);
                    _lastOrderId = result.LastOrderId;
                    logger.LogInformation(
                        "Stripe reconciliation updated {Count} order(s), expired {Expired}.",
                        result.Updated, expired);
                }
                else if (expired != 0)
                {
                    logger.LogInformation("Expired {Expired} unpaid orders without Stripe.", expired);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Stripe reconciliation failed; will retry next interval");
            }
        }
    }
}
