namespace Berryfy.Domain.Repositories.PaymentInterfaces
{
    public interface IStripeWebhookEventRepository
    {
        Task<bool> TryBeginProcessingAsync(string eventId, string eventType, string? providerObjectId, CancellationToken cancellationToken = default);
        Task MarkProcessedAsync(string eventId, CancellationToken cancellationToken = default);
        Task MarkFailedAsync(string eventId, string errorMessage, CancellationToken cancellationToken = default);
    }

    public interface IPaymentLockRepository
    {
        Task<IAsyncDisposable> AcquireOrderPaymentLockAsync(int orderId, CancellationToken cancellationToken = default);
    }
}
