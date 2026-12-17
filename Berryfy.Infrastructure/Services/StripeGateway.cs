using Berryfy.Application.Config;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Stripe;

namespace Berryfy.Infrastructure.Services
{
    public class StripeGateway : IStripeGateway
    {
        private readonly StripeSettings _settings;
        private readonly ILogger<StripeGateway> _logger;
        private readonly IStripeClient? _client;

        public StripeGateway(IOptions<StripeSettings> options, ILogger<StripeGateway> logger)
        {
            _settings = options.Value ?? new StripeSettings();
            _logger = logger;

            if (!string.IsNullOrWhiteSpace(_settings.SecretKey))
            {
                _client = new StripeClient(_settings.SecretKey.Trim());
            }
        }

        public bool IsConfigured =>
            _client != null &&
            !string.IsNullOrWhiteSpace(_settings.SecretKey) &&
            !string.IsNullOrWhiteSpace(_settings.PublishableKey);

        public bool IsWebhookConfigured => !string.IsNullOrWhiteSpace(_settings.WebhookSecret);

        public string PublishableKey => _settings.PublishableKey.Trim();

        public string DefaultCurrency => string.IsNullOrWhiteSpace(_settings.Currency)
            ? "usd"
            : _settings.Currency.Trim().ToLowerInvariant();

        public async Task<StripePaymentIntentResult> CreatePaymentIntentAsync(
            StripeCreatePaymentIntentParams request,
            string idempotencyKey,
            CancellationToken cancellationToken = default)
        {
            var client = EnsureClient();
            var service = new PaymentIntentService(client);

            var options = new PaymentIntentCreateOptions
            {
                Amount = request.AmountInMinorUnits,
                Currency = request.Currency.Trim().ToLowerInvariant(),
                AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
                {
                    Enabled = true
                },
                ReceiptEmail = string.IsNullOrWhiteSpace(request.ReceiptEmail) ? null : request.ReceiptEmail.Trim(),
                Description = request.Description,
                Metadata = new Dictionary<string, string>(request.Metadata)
            };

            var requestOptions = new RequestOptions
            {
                IdempotencyKey = idempotencyKey
            };

            var intent = await service.CreateAsync(options, requestOptions, cancellationToken);
            return MapPaymentIntent(intent);
        }

        public async Task<StripePaymentIntentResult?> GetPaymentIntentAsync(
            string paymentIntentId,
            CancellationToken cancellationToken = default)
        {
            var client = EnsureClient();
            var service = new PaymentIntentService(client);

            try
            {
                var options = new PaymentIntentGetOptions
                {
                    Expand = new List<string>
                    {
                        "latest_charge",
                        "latest_charge.balance_transaction"
                    }
                };

                var intent = await service.GetAsync(paymentIntentId, options, cancellationToken: cancellationToken);
                return MapPaymentIntent(intent);
            }
            catch (StripeException ex) when (ex.HttpStatusCode == System.Net.HttpStatusCode.NotFound)
            {
                return null;
            }
        }

        public async Task<StripePaymentIntentResult> UpdatePaymentIntentAsync(
            string paymentIntentId,
            long amountInMinorUnits,
            string? receiptEmail,
            Dictionary<string, string>? metadata,
            CancellationToken cancellationToken = default)
        {
            var client = EnsureClient();
            var service = new PaymentIntentService(client);

            var options = new PaymentIntentUpdateOptions
            {
                Amount = amountInMinorUnits,
                ReceiptEmail = string.IsNullOrWhiteSpace(receiptEmail) ? null : receiptEmail.Trim(),
                Metadata = metadata != null ? new Dictionary<string, string>(metadata) : null
            };

            var intent = await service.UpdateAsync(paymentIntentId, options, cancellationToken: cancellationToken);
            return MapPaymentIntent(intent);
        }

        public async Task<StripeRefundResult> CreateRefundAsync(
            StripeCreateRefundParams request,
            string idempotencyKey,
            CancellationToken cancellationToken = default)
        {
            var client = EnsureClient();
            var service = new RefundService(client);

            var options = new RefundCreateOptions
            {
                PaymentIntent = request.PaymentIntentId,
                Amount = request.AmountInMinorUnits,
                Reason = MapStripeRefundReason(request.Reason),
                Metadata = new Dictionary<string, string>(request.Metadata)
            };

            var requestOptions = new RequestOptions
            {
                IdempotencyKey = idempotencyKey
            };

            try
            {
                var refund = await service.CreateAsync(options, requestOptions, cancellationToken);
                var succeeded = string.Equals(refund.Status, "succeeded", StringComparison.OrdinalIgnoreCase)
                    || string.Equals(refund.Status, "pending", StringComparison.OrdinalIgnoreCase);

                return new StripeRefundResult
                {
                    Success = succeeded,
                    RefundId = refund.Id,
                    Status = refund.Status,
                    AmountInMinorUnits = refund.Amount,
                    ErrorMessage = succeeded ? null : $"Stripe refund status: {refund.Status}",
                    FailureReason = refund.FailureReason
                };
            }
            catch (StripeException ex)
            {
                _logger.LogWarning(ex, "Stripe refund failed for PaymentIntent {PaymentIntentId}: {Code}",
                    request.PaymentIntentId, ex.StripeError?.Code);

                return new StripeRefundResult
                {
                    Success = false,
                    ErrorMessage = ex.StripeError?.Message ?? ex.Message,
                    FailureReason = ex.StripeError?.Code
                };
            }
        }

        public StripeWebhookEventData ParseAndVerifyWebhook(string payload, string signatureHeader)
        {
            if (string.IsNullOrWhiteSpace(_settings.WebhookSecret))
            {
                throw new InvalidOperationException("Stripe webhook signing secret (Stripe:WebhookSecret) is not configured.");
            }

            if (string.IsNullOrWhiteSpace(signatureHeader))
            {
                throw new StripeException("Missing Stripe-Signature header.");
            }

            // throwOnApiVersionMismatch: false prevents breakage when Stripe Dashboard webhook endpoint
            // uses a slightly different API version than the pinned SDK version.
            var stripeEvent = EventUtility.ConstructEvent(
                payload,
                signatureHeader,
                _settings.WebhookSecret.Trim(),
                throwOnApiVersionMismatch: false);

            var data = new StripeWebhookEventData
            {
                EventId = stripeEvent.Id,
                EventType = stripeEvent.Type
            };

            switch (stripeEvent.Data.Object)
            {
                case PaymentIntent pi:
                    data.ProviderObjectId = pi.Id;
                    data.PaymentIntent = MapPaymentIntent(pi);
                    break;
                case Charge charge:
                    data.ProviderObjectId = charge.PaymentIntentId ?? charge.Id;
                    data.Charge = new StripeChargeEventData
                    {
                        ChargeId = charge.Id,
                        PaymentIntentId = charge.PaymentIntentId,
                        Amount = charge.Amount,
                        AmountRefunded = charge.AmountRefunded,
                        Refunded = charge.Refunded
                    };
                    break;
                case Dispute dispute:
                    data.ProviderObjectId = dispute.PaymentIntentId ?? dispute.Id;
                    data.Dispute = new StripeDisputeEventData
                    {
                        DisputeId = dispute.Id,
                        PaymentIntentId = dispute.PaymentIntentId,
                        Reason = dispute.Reason,
                        Status = dispute.Status
                    };
                    break;
            }

            return data;
        }

        private IStripeClient EnsureClient()
        {
            if (_client == null)
            {
                throw new InvalidOperationException("Stripe SecretKey (Stripe:SecretKey) is not configured.");
            }
            return _client;
        }

        private static string? MapStripeRefundReason(string? reason)
        {
            if (string.IsNullOrWhiteSpace(reason))
            {
                return RefundReasons.RequestedByCustomer;
            }

            var normalized = reason.Trim().ToLowerInvariant();
            if (normalized.Contains("duplicate"))
            {
                return RefundReasons.Duplicate;
            }
            if (normalized.Contains("fraud"))
            {
                return RefundReasons.Fraudulent;
            }
            return RefundReasons.RequestedByCustomer;
        }

        private static StripePaymentIntentResult MapPaymentIntent(PaymentIntent intent)
        {
            var latestCharge = intent.LatestCharge;
            var card = latestCharge?.PaymentMethodDetails?.Card;
            var billing = latestCharge?.BillingDetails;
            var address = billing?.Address;

            decimal? fee = null;
            if (latestCharge?.BalanceTransaction != null)
            {
                fee = latestCharge.BalanceTransaction.Fee / 100m;
            }

            return new StripePaymentIntentResult
            {
                Id = intent.Id,
                ClientSecret = intent.ClientSecret ?? string.Empty,
                Status = intent.Status ?? string.Empty,
                Amount = intent.Amount,
                AmountReceived = intent.AmountReceived,
                Currency = (intent.Currency ?? "usd").ToUpperInvariant(),
                PaymentMethodId = intent.PaymentMethodId,
                PaymentMethodType = latestCharge?.PaymentMethodDetails?.Type,
                CardLast4 = card?.Last4,
                CardBrand = card?.Brand,
                CardFunding = card?.Funding,
                PayerEmail = billing?.Email ?? intent.ReceiptEmail,
                PayerName = billing?.Name,
                BillingAddress1 = address?.Line1,
                BillingAddress2 = address?.Line2,
                BillingCity = address?.City,
                BillingState = address?.State,
                BillingPostalCode = address?.PostalCode,
                BillingCountry = address?.Country,
                ProcessingFee = fee,
                LastPaymentErrorMessage = intent.LastPaymentError?.Message,
                LastPaymentErrorCode = intent.LastPaymentError?.Code,
                Metadata = intent.Metadata != null
                    ? new Dictionary<string, string>(intent.Metadata)
                    : new Dictionary<string, string>()
            };
        }
    }
}
