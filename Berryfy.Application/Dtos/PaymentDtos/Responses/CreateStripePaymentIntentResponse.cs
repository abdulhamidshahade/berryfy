using Berryfy.Domain.Constants;

namespace Berryfy.Application.Dtos.PaymentDtos.Responses
{
    public class CreateStripePaymentIntentResponse
    {
        public string ClientSecret { get; set; } = string.Empty;
        public string PaymentIntentId { get; set; } = string.Empty;
        public string PublishableKey { get; set; } = string.Empty;
        public string TransactionId { get; set; } = string.Empty;
        public int OrderId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "USD";
        public PaymentStatus Status { get; set; }
    }
}
