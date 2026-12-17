using Berryfy.Application.Dtos;
using Berryfy.Application.Dtos.PaymentDtos.Requests;
using Berryfy.Application.Dtos.PaymentDtos.Responses;
using Berryfy.Domain.Entities.PaymentEntities;

namespace Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces
{
    public interface IStripePaymentService
    {
        Task<ApplicationResponse<CreateStripePaymentIntentResponse>> CreateOrReusePaymentIntentAsync(
            CreateStripePaymentIntentRequest request,
            int userId,
            string? sessionId,
            CancellationToken cancellationToken = default);

        Task<ApplicationResponse<PaymentResponseDto>> ConfirmPaymentIntentAsync(
            string paymentIntentId,
            int userId,
            bool isAdmin,
            CancellationToken cancellationToken = default);

        Task<ApplicationResponse<bool>> HandleWebhookAsync(
            string payload,
            string signatureHeader,
            CancellationToken cancellationToken = default);

        Task<ApplicationResponse<PaymentResponseDto>> ReconcilePaymentByTransactionIdAsync(
            string transactionId,
            CancellationToken cancellationToken = default);

        Task<ApplicationResponse<PaymentResponseDto>> ReconcilePaymentAsync(
            Payment payment,
            CancellationToken cancellationToken = default);
    }
}
