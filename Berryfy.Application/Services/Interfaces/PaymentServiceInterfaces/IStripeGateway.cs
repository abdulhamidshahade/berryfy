namespace Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces
{
    public interface IStripeGateway
    {
        bool IsConfigured { get; }
        bool IsWebhookConfigured { get; }
        string PublishableKey { get; }
        string DefaultCurrency { get; }

        Task<StripePaymentIntentResult> CreatePaymentIntentAsync(
            StripeCreatePaymentIntentParams request,
            string idempotencyKey,
            CancellationToken cancellationToken = default);

        Task<StripePaymentIntentResult?> GetPaymentIntentAsync(
            string paymentIntentId,
            CancellationToken cancellationToken = default);

        Task<StripePaymentIntentResult> UpdatePaymentIntentAsync(
            string paymentIntentId,
            long amountInMinorUnits,
            string? receiptEmail,
            Dictionary<string, string>? metadata,
            CancellationToken cancellationToken = default);

        Task<StripeRefundResult> CreateRefundAsync(
            StripeCreateRefundParams request,
            string idempotencyKey,
            CancellationToken cancellationToken = default);

        StripeWebhookEventData ParseAndVerifyWebhook(string payload, string signatureHeader);
    }

    public sealed class StripeCreatePaymentIntentParams
    {
        public long AmountInMinorUnits { get; set; }
        public string Currency { get; set; } = "usd";
        public string? ReceiptEmail { get; set; }
        public string? Description { get; set; }
        public Dictionary<string, string> Metadata { get; set; } = new();
    }

    public sealed class StripePaymentIntentResult
    {
        public string Id { get; set; } = string.Empty;
        public string ClientSecret { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public long Amount { get; set; }
        public long AmountReceived { get; set; }
        public string Currency { get; set; } = "usd";
        public string? PaymentMethodId { get; set; }
        public string? PaymentMethodType { get; set; }
        public string? CardLast4 { get; set; }
        public string? CardBrand { get; set; }
        public string? CardFunding { get; set; }
        public string? PayerEmail { get; set; }
        public string? PayerName { get; set; }
        public string? BillingAddress1 { get; set; }
        public string? BillingAddress2 { get; set; }
        public string? BillingCity { get; set; }
        public string? BillingState { get; set; }
        public string? BillingPostalCode { get; set; }
        public string? BillingCountry { get; set; }
        public decimal? ProcessingFee { get; set; }
        public string? LastPaymentErrorMessage { get; set; }
        public string? LastPaymentErrorCode { get; set; }
        public Dictionary<string, string> Metadata { get; set; } = new();
    }

    public sealed class StripeCreateRefundParams
    {
        public string PaymentIntentId { get; set; } = string.Empty;
        public long AmountInMinorUnits { get; set; }
        public string? Reason { get; set; }
        public Dictionary<string, string> Metadata { get; set; } = new();
    }

    public sealed class StripeRefundResult
    {
        public bool Success { get; set; }
        public string? RefundId { get; set; }
        public string? Status { get; set; }
        public long AmountInMinorUnits { get; set; }
        public string? ErrorMessage { get; set; }
        public string? FailureReason { get; set; }
    }

    public sealed class StripeWebhookEventData
    {
        public string EventId { get; set; } = string.Empty;
        public string EventType { get; set; } = string.Empty;
        public string? ProviderObjectId { get; set; }
        public StripePaymentIntentResult? PaymentIntent { get; set; }
        public StripeChargeEventData? Charge { get; set; }
        public StripeDisputeEventData? Dispute { get; set; }
    }

    public sealed class StripeChargeEventData
    {
        public string ChargeId { get; set; } = string.Empty;
        public string? PaymentIntentId { get; set; }
        public long Amount { get; set; }
        public long AmountRefunded { get; set; }
        public bool Refunded { get; set; }
    }

    public sealed class StripeDisputeEventData
    {
        public string DisputeId { get; set; } = string.Empty;
        public string? PaymentIntentId { get; set; }
        public string? Reason { get; set; }
        public string? Status { get; set; }
    }
}
