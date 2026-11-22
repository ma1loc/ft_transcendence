namespace Core.Entities;

// A persisted event receipt makes webhook processing durable across server restarts.
public sealed class StripeProcessedEvent
{
    public required string Id { get; set; }
    public DateTime ProcessedAtUtc { get; set; } = DateTime.UtcNow;
}
