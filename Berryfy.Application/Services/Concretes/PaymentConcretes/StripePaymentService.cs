using System.Globalization;
using System.Text.Json;
using Berryfy.Application.Dtos;
using Berryfy.Application.Dtos.OrderDtos.Responses;
using Berryfy.Application.Dtos.PaymentDtos.Requests;
using Berryfy.Application.Dtos.PaymentDtos.Responses;
using Berryfy.Application.Services.Interfaces.OrderServiceInterfaces;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Berryfy.Application.Services.Interfaces.ShoppingCartServiceInterfaces;
using Berryfy.Domain.Constants;
using Berryfy.Domain.Entities.PaymentEntities;
using Berryfy.Domain.Repositories.PaymentInterfaces;
using Microsoft.Extensions.Logging;

namespace Berryfy.Application.Services.Concretes.PaymentConcretes
{
    public class StripePaymentService : IStripePaymentService
    {
        private const string ProviderName = "stripe";
        private const long StripeMinimumUsdMinorUnits = 50;

        private readonly IPaymentRepository _paymentRepository;
        private readonly IStripeWebhookEventRepository _webhookEventRepository;
        private readonly IPaymentLockRepository _paymentLockRepository;
        private readonly IOrderService _orderService;
        private readonly ICartService _cartService;
        private readonly IStripeGateway _stripeGateway;
        private readonly ILogger<StripePaymentService> _logger;

        public StripePaymentService(
            IPaymentRepository paymentRepository,
            IStripeWebhookEventRepository webhookEventRepository,
            IPaymentLockRepository paymentLockRepository,
            IOrderService orderService,
            ICartService cartService,
            IStripeGateway stripeGateway,
            ILogger<StripePaymentService> logger)
        {
            _paymentRepository = paymentRepository;
            _webhookEventRepository = webhookEventRepository;
            _paymentLockRepository = paymentLockRepository;
            _orderService = orderService;
            _cartService = cartService;
            _stripeGateway = stripeGateway;
            _logger = logger;
        }

        public async Task<ApplicationResponse<CreateStripePaymentIntentResponse>> CreateOrReusePaymentIntentAsync(
            CreateStripePaymentIntentRequest request,
            int userId,
            string? sessionId,
            CancellationToken cancellationToken = default)
        {
            if (!_stripeGateway.IsConfigured)
            {
                _logger.LogError("Stripe payment attempt failed because Stripe API keys are not configured.");
                return Fail<CreateStripePaymentIntentResponse>("Stripe payments are not configured on the server.");
            }

            var initialOrderResp = await _orderService.GetOrderByIdAsync(request.OrderId);
            if (initialOrderResp == null || !initialOrderResp.IsSuccess || initialOrderResp.Value == null)
            {
                return Fail<CreateStripePaymentIntentResponse>("Order not found.");
            }

            if (initialOrderResp.Value.UserId != userId)
            {
                return Fail<CreateStripePaymentIntentResponse>("FORBIDDEN");
            }

            await using var orderLock = await _paymentLockRepository.AcquireOrderPaymentLockAsync(request.OrderId, cancellationToken);

            var orderResp = await _orderService.GetOrderByIdAsync(request.OrderId);
            if (orderResp == null || !orderResp.IsSuccess || orderResp.Value == null)
            {
                return Fail<CreateStripePaymentIntentResponse>("Order not found.");
            }

            var order = orderResp.Value;
            if (order.UserId != userId)
            {
                return Fail<CreateStripePaymentIntentResponse>("FORBIDDEN");
            }

            if (order.Status != OrderStatus.Pending || order.IsPaid)
            {
                return Fail<CreateStripePaymentIntentResponse>("CONFLICT:This order is not awaiting payment.");
            }

            var amountInMinorUnits = ToMinorUnits(order.Total);
            if (amountInMinorUnits < StripeMinimumUsdMinorUnits)
            {
                return Fail<CreateStripePaymentIntentResponse>("Order total must be at least $0.50 to process with Stripe.");
            }

            var currencyLower = _stripeGateway.DefaultCurrency.ToLowerInvariant();
            var currencyUpper = currencyLower.ToUpperInvariant();
            var receiptEmail = FirstNonEmpty(request.PayerEmail, order.CustomerEmail);
            var payerName = FirstNonEmpty(request.PayerName, order.ShippingName);

            var existingPaymentResp = await _paymentRepository.GetByOrderIdAsync(order.Id);
            var existingPayment = existingPaymentResp.IsSuccess ? existingPaymentResp.Value : null;

            if (existingPayment != null)
            {
                if (existingPayment.Status is PaymentStatus.Completed or PaymentStatus.Refunded or PaymentStatus.PartiallyRefunded)
                {
                    return Fail<CreateStripePaymentIntentResponse>("CONFLICT:Payment has already been completed for this order.");
                }

                if (string.Equals(existingPayment.Provider, ProviderName, StringComparison.OrdinalIgnoreCase) &&
                    !string.IsNullOrWhiteSpace(existingPayment.ProviderTransactionId) &&
                    existingPayment.Status is PaymentStatus.Pending or PaymentStatus.Processing or PaymentStatus.Failed)
                {
                    var existingIntent = await _stripeGateway.GetPaymentIntentAsync(
                        existingPayment.ProviderTransactionId,
                        cancellationToken);

                    if (existingIntent != null)
                    {
                        if (string.Equals(existingIntent.Status, "succeeded", StringComparison.OrdinalIgnoreCase))
                        {
                            await ApplyIntentToPaymentAndOrderAsync(existingPayment, existingIntent, order, cancellationToken);
                            return Fail<CreateStripePaymentIntentResponse>("CONFLICT:Payment has already been completed for this order.");
                        }

                        if (string.Equals(existingIntent.Status, "processing", StringComparison.OrdinalIgnoreCase))
                        {
                            existingPayment.Status = PaymentStatus.Processing;
                            await _paymentRepository.UpdateAsync(existingPayment);
                            return Fail<CreateStripePaymentIntentResponse>("CONFLICT:A payment is currently processing for this order.");
                        }

                        if (IsReusableStripeStatus(existingIntent.Status))
                        {
                            var activeIntent = existingIntent;
                            var metadata = BuildMetadata(order, userId, existingPayment.TransactionId);

                            if (existingIntent.Amount != amountInMinorUnits ||
                                !string.Equals(existingIntent.PayerEmail, receiptEmail, StringComparison.OrdinalIgnoreCase))
                            {
                                activeIntent = await _stripeGateway.UpdatePaymentIntentAsync(
                                    existingIntent.Id,
                                    amountInMinorUnits,
                                    receiptEmail,
                                    metadata,
                                    cancellationToken);
                            }

                            var fee = EstimateStripeFee(order.Total);
                            existingPayment.Amount = order.Total;
                            existingPayment.Currency = currencyUpper;
                            existingPayment.ProcessingFee = fee;
                            existingPayment.NetAmount = Math.Max(0m, order.Total - fee);
                            existingPayment.Status = PaymentStatus.Pending;
                            existingPayment.ErrorMessage = null;
                            existingPayment.FailureReason = null;
                            ApplyBillingFallback(existingPayment, request, order);

                            await _paymentRepository.UpdateAsync(existingPayment);

                            return new ApplicationResponse<CreateStripePaymentIntentResponse>
                            {
                                IsSuccess = true,
                                SuccessMessage = "Stripe payment intent ready.",
                                Value = new CreateStripePaymentIntentResponse
                                {
                                    ClientSecret = activeIntent.ClientSecret,
                                    PaymentIntentId = activeIntent.Id,
                                    PublishableKey = _stripeGateway.PublishableKey,
                                    TransactionId = existingPayment.TransactionId,
                                    OrderId = order.Id,
                                    Amount = order.Total,
                                    Currency = currencyUpper,
                                    Status = existingPayment.Status
                                }
                            };
                        }

                        if (string.Equals(existingIntent.Status, "canceled", StringComparison.OrdinalIgnoreCase) &&
                            existingPayment.Status != PaymentStatus.Cancelled)
                        {
                            existingPayment.Status = PaymentStatus.Cancelled;
                            await _paymentRepository.UpdateAsync(existingPayment);
                        }
                    }
                }
            }

            var transactionId = GenerateTransactionId();
            var intentMetadata = BuildMetadata(order, userId, transactionId);
            var idempotencyKey = $"berryfy-pi-order-{order.Id}-amt-{amountInMinorUnits}-tx-{transactionId}";

            var createdIntent = await _stripeGateway.CreatePaymentIntentAsync(
                new StripeCreatePaymentIntentParams
                {
                    AmountInMinorUnits = amountInMinorUnits,
                    Currency = currencyLower,
                    ReceiptEmail = receiptEmail,
                    Description = $"Berryfy Order {order.ReferenceNumber ?? $"#{order.Id}"}",
                    Metadata = intentMetadata
                },
                idempotencyKey,
                cancellationToken);

            var estimatedFee = EstimateStripeFee(order.Total);
            var payment = new Payment
            {
                UserId = userId,
                OrderId = order.Id,
                TransactionId = transactionId,
                Status = PaymentStatus.Pending,
                Method = PaymentMethod.CreditCard,
                Provider = ProviderName,
                Amount = order.Total,
                Currency = currencyUpper,
                ProviderTransactionId = createdIntent.Id,
                PayerEmail = receiptEmail,
                PayerName = payerName,
                BillingAddress1 = FirstNonEmpty(request.BillingAddress1, order.ShippingAddress1),
                BillingAddress2 = FirstNonEmpty(request.BillingAddress2, order.ShippingAddress2),
                BillingCity = FirstNonEmpty(request.BillingCity, order.ShippingCity),
                BillingState = FirstNonEmpty(request.BillingState, order.ShippingState),
                BillingPostalCode = FirstNonEmpty(request.BillingPostalCode, order.ShippingPostalCode),
                BillingCountry = FirstNonEmpty(request.BillingCountry, order.ShippingCountry, "US"),
                ProcessingFee = estimatedFee,
                NetAmount = Math.Max(0m, order.Total - estimatedFee),
                RefundedAmount = 0m,
                Metadata = JsonSerializer.Serialize(new
                {
                    orderId = order.Id,
                    orderReference = order.ReferenceNumber,
                    stripePaymentIntentId = createdIntent.Id,
                    sessionId
                })
            };

            var savedPaymentResp = await _paymentRepository.CreateAsync(payment);
            if (!savedPaymentResp.IsSuccess || savedPaymentResp.Value == null)
            {
                _logger.LogError(
                    "Created Stripe PaymentIntent {PaymentIntentId} for order {OrderId} but failed to persist local payment record.",
                    createdIntent.Id, order.Id);
                return Fail<CreateStripePaymentIntentResponse>("Could not initialize payment record. Please try again.");
            }

            return new ApplicationResponse<CreateStripePaymentIntentResponse>
            {
                IsSuccess = true,
                SuccessMessage = "Stripe payment intent created.",
                Value = new CreateStripePaymentIntentResponse
                {
                    ClientSecret = createdIntent.ClientSecret,
                    PaymentIntentId = createdIntent.Id,
                    PublishableKey = _stripeGateway.PublishableKey,
                    TransactionId = savedPaymentResp.Value.TransactionId,
                    OrderId = order.Id,
                    Amount = order.Total,
                    Currency = currencyUpper,
                    Status = savedPaymentResp.Value.Status
                }
            };
        }

        public async Task<ApplicationResponse<PaymentResponseDto>> ConfirmPaymentIntentAsync(
            string paymentIntentId,
            int userId,
            bool isAdmin,
            CancellationToken cancellationToken = default)
        {
            if (!_stripeGateway.IsConfigured)
            {
                return Fail<PaymentResponseDto>("Stripe payments are not configured on the server.");
            }

            if (string.IsNullOrWhiteSpace(paymentIntentId) || !paymentIntentId.StartsWith("pi_", StringComparison.Ordinal))
            {
                return Fail<PaymentResponseDto>("Invalid Stripe PaymentIntent ID.");
            }

            var paymentResp = await _paymentRepository.GetByProviderTransactionIdAsync(paymentIntentId.Trim());
            if (!paymentResp.IsSuccess || paymentResp.Value == null)
            {
                return Fail<PaymentResponseDto>("NOT_FOUND:Payment not found for the specified PaymentIntent.");
            }

            var payment = paymentResp.Value;
            if (!isAdmin && payment.UserId != userId)
            {
                return Fail<PaymentResponseDto>("FORBIDDEN");
            }

            return await ReconcilePaymentAsync(payment, cancellationToken);
        }

        public async Task<ApplicationResponse<PaymentResponseDto>> ReconcilePaymentByTransactionIdAsync(
            string transactionId,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(transactionId))
            {
                return Fail<PaymentResponseDto>("Transaction ID is required.");
            }

            var paymentResp = await _paymentRepository.GetByTransactionIdAsync(transactionId.Trim());
            if (!paymentResp.IsSuccess || paymentResp.Value == null)
            {
                return Fail<PaymentResponseDto>("NOT_FOUND:Payment not found.");
            }

            return await ReconcilePaymentAsync(paymentResp.Value, cancellationToken);
        }

        public async Task<ApplicationResponse<PaymentResponseDto>> ReconcilePaymentAsync(
            Payment payment,
            CancellationToken cancellationToken = default)
        {
            if (!_stripeGateway.IsConfigured)
            {
                return Fail<PaymentResponseDto>("Stripe payments are not configured on the server.");
            }

            if (string.IsNullOrWhiteSpace(payment.ProviderTransactionId))
            {
                return Fail<PaymentResponseDto>("Payment is missing a Stripe PaymentIntent reference.");
            }

            var intent = await _stripeGateway.GetPaymentIntentAsync(payment.ProviderTransactionId, cancellationToken);
            if (intent == null)
            {
                return Fail<PaymentResponseDto>("Stripe PaymentIntent could not be found.");
            }

            if (payment.OrderId.HasValue)
            {
                await using var orderLock = await _paymentLockRepository.AcquireOrderPaymentLockAsync(
                    payment.OrderId.Value,
                    cancellationToken);

                var refreshedPayment = (await _paymentRepository.GetByIdAsync(payment.Id)).Value ?? payment;
                var orderResp = await _orderService.GetOrderByIdAsync(payment.OrderId.Value);
                return await ApplyIntentToPaymentAndOrderAsync(
                    refreshedPayment,
                    intent,
                    orderResp?.IsSuccess == true ? orderResp.Value : null,
                    cancellationToken);
            }

            return await ApplyIntentToPaymentAndOrderAsync(payment, intent, null, cancellationToken);
        }

        public async Task<ApplicationResponse<bool>> HandleWebhookAsync(
            string payload,
            string signatureHeader,
            CancellationToken cancellationToken = default)
        {
            if (!_stripeGateway.IsWebhookConfigured)
            {
                _logger.LogError("Stripe webhook received but Stripe:WebhookSecret is not configured.");
                return Fail<bool>("WEBHOOK_NOT_CONFIGURED:Stripe webhook signing secret is not configured.");
            }

            StripeWebhookEventData webhookEvent;
            try
            {
                webhookEvent = _stripeGateway.ParseAndVerifyWebhook(payload, signatureHeader);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Rejected Stripe webhook with invalid signature.");
                return Fail<bool>("INVALID_SIGNATURE:Invalid Stripe webhook signature.");
            }

            var claimed = await _webhookEventRepository.TryBeginProcessingAsync(
                webhookEvent.EventId,
                webhookEvent.EventType,
                webhookEvent.ProviderObjectId,
                cancellationToken);

            if (!claimed)
            {
                _logger.LogInformation("Ignoring duplicate Stripe webhook event {EventId} ({EventType}).",
                    webhookEvent.EventId, webhookEvent.EventType);
                return new ApplicationResponse<bool>
                {
                    IsSuccess = true,
                    SuccessMessage = "Duplicate webhook event ignored.",
                    Value = true
                };
            }

            try
            {
                switch (webhookEvent.EventType)
                {
                    case "payment_intent.succeeded":
                    case "payment_intent.processing":
                    case "payment_intent.payment_failed":
                    case "payment_intent.canceled":
                        await HandlePaymentIntentWebhookAsync(webhookEvent, cancellationToken);
                        break;

                    case "charge.refunded":
                        await HandleChargeRefundedWebhookAsync(webhookEvent, cancellationToken);
                        break;

                    case "charge.dispute.created":
                        await HandleDisputeCreatedWebhookAsync(webhookEvent, cancellationToken);
                        break;

                    default:
                        _logger.LogDebug("Unhandled Stripe webhook event type {EventType} ({EventId}).",
                            webhookEvent.EventType, webhookEvent.EventId);
                        break;
                }

                await _webhookEventRepository.MarkProcessedAsync(webhookEvent.EventId, cancellationToken);
                return new ApplicationResponse<bool>
                {
                    IsSuccess = true,
                    SuccessMessage = "Webhook processed successfully.",
                    Value = true
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to process Stripe webhook event {EventId} ({EventType}).",
                    webhookEvent.EventId, webhookEvent.EventType);
                await _webhookEventRepository.MarkFailedAsync(webhookEvent.EventId, ex.Message, cancellationToken);
                return Fail<bool>("INTERNAL_ERROR:Failed to process Stripe webhook event.");
            }
        }

        private async Task HandlePaymentIntentWebhookAsync(
            StripeWebhookEventData webhookEvent,
            CancellationToken cancellationToken)
        {
            var pi = webhookEvent.PaymentIntent;
            if (pi == null || string.IsNullOrWhiteSpace(pi.Id))
            {
                return;
            }

            var payment = (await _paymentRepository.GetByProviderTransactionIdAsync(pi.Id)).Value;
            if (payment == null &&
                pi.Metadata.TryGetValue("order_id", out var orderIdStr) &&
                int.TryParse(orderIdStr, out var metaOrderId))
            {
                var candidate = (await _paymentRepository.GetByOrderIdAsync(metaOrderId)).Value;
                if (candidate != null &&
                    (string.IsNullOrWhiteSpace(candidate.ProviderTransactionId) ||
                     string.Equals(candidate.ProviderTransactionId, pi.Id, StringComparison.Ordinal)))
                {
                    payment = candidate;
                    payment.ProviderTransactionId = pi.Id;
                }
            }

            if (payment == null)
            {
                _logger.LogWarning(
                    "Stripe webhook {EventType} for PaymentIntent {PaymentIntentId} does not match any local payment.",
                    webhookEvent.EventType, pi.Id);
                return;
            }

            // Re-fetch from Stripe on success so we expand latest_charge and balance_transaction (real card details & fee).
            StripePaymentIntentResult authoritativeIntent = pi;
            if (string.Equals(webhookEvent.EventType, "payment_intent.succeeded", StringComparison.Ordinal) &&
                _stripeGateway.IsConfigured)
            {
                authoritativeIntent = await _stripeGateway.GetPaymentIntentAsync(pi.Id, cancellationToken) ?? pi;
            }

            var markExplicitFailure = string.Equals(webhookEvent.EventType, "payment_intent.payment_failed", StringComparison.Ordinal);

            if (payment.OrderId.HasValue)
            {
                await using var orderLock = await _paymentLockRepository.AcquireOrderPaymentLockAsync(
                    payment.OrderId.Value,
                    cancellationToken);

                var refreshedPayment = (await _paymentRepository.GetByIdAsync(payment.Id)).Value ?? payment;
                var orderResp = await _orderService.GetOrderByIdAsync(payment.OrderId.Value);
                var result = await ApplyIntentToPaymentAndOrderAsync(
                    refreshedPayment,
                    authoritativeIntent,
                    orderResp?.IsSuccess == true ? orderResp.Value : null,
                    cancellationToken,
                    markExplicitFailure);

                if (!result.IsSuccess)
                {
                    throw new InvalidOperationException(result.ErrorMessage ?? "Failed to reconcile Stripe PaymentIntent.");
                }
            }
            else
            {
                var result = await ApplyIntentToPaymentAndOrderAsync(
                    payment,
                    authoritativeIntent,
                    null,
                    cancellationToken,
                    markExplicitFailure);

                if (!result.IsSuccess)
                {
                    throw new InvalidOperationException(result.ErrorMessage ?? "Failed to reconcile Stripe PaymentIntent.");
                }
            }
        }

        private async Task HandleChargeRefundedWebhookAsync(
            StripeWebhookEventData webhookEvent,
            CancellationToken cancellationToken)
        {
            var charge = webhookEvent.Charge;
            if (charge == null || string.IsNullOrWhiteSpace(charge.PaymentIntentId))
            {
                return;
            }

            var payment = (await _paymentRepository.GetByProviderTransactionIdAsync(charge.PaymentIntentId)).Value;
            if (payment == null)
            {
                _logger.LogWarning(
                    "Stripe charge.refunded webhook for PaymentIntent {PaymentIntentId} does not match any local payment.",
                    charge.PaymentIntentId);
                return;
            }

            if (payment.OrderId.HasValue)
            {
                await using var orderLock = await _paymentLockRepository.AcquireOrderPaymentLockAsync(
                    payment.OrderId.Value,
                    cancellationToken);
                await ReconcileRefundFromChargeAsync(payment.Id, charge);
            }
            else
            {
                await ReconcileRefundFromChargeAsync(payment.Id, charge);
            }
        }

        private async Task ReconcileRefundFromChargeAsync(int paymentId, StripeChargeEventData charge)
        {
            var payment = (await _paymentRepository.GetByIdAsync(paymentId)).Value;
            if (payment == null)
            {
                return;
            }

            var refundedDollars = Math.Round(charge.AmountRefunded / 100m, 2, MidpointRounding.AwayFromZero);
            payment.RefundedAmount = Math.Max(payment.RefundedAmount, refundedDollars);
            payment.RefundedAt ??= DateTime.UtcNow;
            payment.Status = (charge.Refunded || payment.RefundedAmount >= payment.Amount)
                ? PaymentStatus.Refunded
                : PaymentStatus.PartiallyRefunded;

            await _paymentRepository.UpdateAsync(payment);
        }

        private async Task HandleDisputeCreatedWebhookAsync(
            StripeWebhookEventData webhookEvent,
            CancellationToken cancellationToken)
        {
            var dispute = webhookEvent.Dispute;
            if (dispute == null || string.IsNullOrWhiteSpace(dispute.PaymentIntentId))
            {
                return;
            }

            var payment = (await _paymentRepository.GetByProviderTransactionIdAsync(dispute.PaymentIntentId)).Value;
            if (payment == null)
            {
                return;
            }

            if (payment.OrderId.HasValue)
            {
                await using var orderLock = await _paymentLockRepository.AcquireOrderPaymentLockAsync(
                    payment.OrderId.Value,
                    cancellationToken);
                await MarkPaymentDisputedAsync(payment.Id, dispute);
            }
            else
            {
                await MarkPaymentDisputedAsync(payment.Id, dispute);
            }
        }

        private async Task MarkPaymentDisputedAsync(int paymentId, StripeDisputeEventData dispute)
        {
            var payment = (await _paymentRepository.GetByIdAsync(paymentId)).Value;
            if (payment == null)
            {
                return;
            }

            payment.Status = PaymentStatus.Disputed;
            var disputeNote = $"Stripe dispute {dispute.DisputeId} ({dispute.Reason ?? "unspecified"}).";
            payment.Notes = string.IsNullOrWhiteSpace(payment.Notes)
                ? disputeNote
                : $"{payment.Notes} | {disputeNote}";

            await _paymentRepository.UpdateAsync(payment);
        }

        private async Task<ApplicationResponse<PaymentResponseDto>> ApplyIntentToPaymentAndOrderAsync(
            Payment payment,
            StripePaymentIntentResult intent,
            OrderResponse? order,
            CancellationToken cancellationToken,
            bool markExplicitFailure = false)
        {
            HydratePaymentFromIntent(payment, intent);

            var normalizedStatus = (intent.Status ?? string.Empty).ToLowerInvariant();
            if (normalizedStatus == "succeeded")
            {
                var expectedMinorUnits = ToMinorUnits(order?.Total ?? payment.Amount);
                var receivedMinorUnits = intent.AmountReceived > 0 ? intent.AmountReceived : intent.Amount;

                if (receivedMinorUnits < expectedMinorUnits ||
                    !string.Equals(intent.Currency, payment.Currency, StringComparison.OrdinalIgnoreCase))
                {
                    _logger.LogCritical(
                        "Stripe PaymentIntent {PaymentIntentId} mismatch for order {OrderId}: expected {ExpectedMinor} {ExpectedCur}, received {ReceivedMinor} {ReceivedCur}.",
                        intent.Id, payment.OrderId, expectedMinorUnits, payment.Currency, receivedMinorUnits, intent.Currency);
                    return Fail<PaymentResponseDto>("Payment amount or currency did not match the order total.");
                }

                if (payment.Status is not (PaymentStatus.Refunded or PaymentStatus.PartiallyRefunded or PaymentStatus.Disputed))
                {
                    payment.Status = PaymentStatus.Completed;
                    payment.ProcessedAt ??= DateTime.UtcNow;
                    payment.CompletedAt ??= DateTime.UtcNow;
                    payment.ErrorMessage = null;
                    payment.FailureReason = null;
                }

                var updatedResp = await _paymentRepository.UpdateAsync(payment);
                var persistedPayment = updatedResp.Value ?? payment;

                if (order != null)
                {
                    await FinalizePaidOrderAsync(order);
                }

                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = true,
                    SuccessMessage = "Payment completed successfully.",
                    Value = new PaymentResponseDto
                    {
                        Success = true,
                        Message = "Payment completed successfully.",
                        Payment = PaymentResponse.MapFromPayment(persistedPayment),
                        TransactionId = persistedPayment.TransactionId,
                        Status = persistedPayment.Status,
                        RedirectUrl = $"/payment/success?orderId={persistedPayment.OrderId}&transactionId={Uri.EscapeDataString(persistedPayment.TransactionId)}"
                    }
                };
            }

            if (normalizedStatus == "processing")
            {
                if (payment.Status is not (PaymentStatus.Completed or PaymentStatus.Refunded or PaymentStatus.PartiallyRefunded))
                {
                    payment.Status = PaymentStatus.Processing;
                    payment.ProcessedAt ??= DateTime.UtcNow;
                    await _paymentRepository.UpdateAsync(payment);
                }

                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = true,
                    SuccessMessage = "Payment is processing.",
                    Value = new PaymentResponseDto
                    {
                        Success = false,
                        Message = "Your payment is still processing. We will confirm your order once funds settle.",
                        Payment = PaymentResponse.MapFromPayment(payment),
                        TransactionId = payment.TransactionId,
                        Status = payment.Status
                    }
                };
            }

            if (normalizedStatus == "canceled")
            {
                if (payment.Status is not (PaymentStatus.Completed or PaymentStatus.Refunded or PaymentStatus.PartiallyRefunded))
                {
                    payment.Status = PaymentStatus.Cancelled;
                    await _paymentRepository.UpdateAsync(payment);
                }

                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = true,
                    SuccessMessage = "Payment was cancelled.",
                    Value = new PaymentResponseDto
                    {
                        Success = false,
                        Message = "This payment was cancelled. You can try again with a new payment method.",
                        Payment = PaymentResponse.MapFromPayment(payment),
                        TransactionId = payment.TransactionId,
                        Status = payment.Status
                    }
                };
            }

            if (markExplicitFailure || !string.IsNullOrWhiteSpace(intent.LastPaymentErrorMessage))
            {
                if (payment.Status is not (PaymentStatus.Completed or PaymentStatus.Refunded or PaymentStatus.PartiallyRefunded))
                {
                    payment.Status = PaymentStatus.Failed;
                    payment.FailedAt = DateTime.UtcNow;
                    payment.ErrorMessage = intent.LastPaymentErrorMessage ?? "Payment failed.";
                    payment.FailureReason = intent.LastPaymentErrorCode ?? "payment_failed";
                    await _paymentRepository.UpdateAsync(payment);

                    if (order != null && !order.IsPaid && order.Status == OrderStatus.Pending)
                    {
                        var mappedOrder = OrderResponse.MapToOrder(order);
                        await _orderService.UpdateOrderPaymentStatusAsync(mappedOrder, PaymentStatus.Failed);
                    }
                }
            }

            return new ApplicationResponse<PaymentResponseDto>
            {
                IsSuccess = true,
                SuccessMessage = "Payment has not completed.",
                Value = new PaymentResponseDto
                {
                    Success = false,
                    Message = payment.ErrorMessage ?? "Payment has not been completed yet.",
                    Payment = PaymentResponse.MapFromPayment(payment),
                    TransactionId = payment.TransactionId,
                    Status = payment.Status
                }
            };
        }

        private async Task FinalizePaidOrderAsync(OrderResponse order)
        {
            // Re-fetch inside the order advisory lock so we always check the freshest persisted state.
            var freshOrderResp = await _orderService.GetOrderByIdAsync(order.Id);
            var currentOrder = freshOrderResp?.IsSuccess == true && freshOrderResp.Value != null
                ? freshOrderResp.Value
                : order;

            if (currentOrder.IsPaid && currentOrder.Status != OrderStatus.Pending)
            {
                return;
            }

            var mappedOrder = OrderResponse.MapToOrder(currentOrder);

            if (currentOrder.Status == OrderStatus.Pending && !currentOrder.IsPaid)
            {
                var inventoryOk = await _orderService.DeductInventoryForPaidOrderAsync(currentOrder.Id);
                if (!inventoryOk.Value)
                {
                    _logger.LogCritical(
                        "Stripe payment succeeded for order {OrderId} but inventory deduction failed. Manual reconciliation required.",
                        currentOrder.Id);
                    throw new InvalidOperationException(
                        $"Payment was captured for order {currentOrder.Id} but inventory could not be finalized.");
                }
            }

            if (!currentOrder.IsPaid)
            {
                var paymentStatusUpdated = await _orderService.UpdateOrderPaymentStatusAsync(mappedOrder, PaymentStatus.Completed);
                if (!paymentStatusUpdated.Value)
                {
                    throw new InvalidOperationException($"Could not update payment status for order {currentOrder.Id}.");
                }
                mappedOrder.isPaid = true;
            }

            if (mappedOrder.Status == OrderStatus.Pending)
            {
                var orderStatusUpdated = await _orderService.UpdateOrderStatusAsync(mappedOrder, OrderStatus.Processing);
                if (!orderStatusUpdated.Value)
                {
                    throw new InvalidOperationException($"Could not transition order {currentOrder.Id} to Processing.");
                }
            }

            if (currentOrder.CartId > 0)
            {
                var cart = await _cartService.GetCartByIdAsync(currentOrder.CartId, CartStatus.PendingPayment);
                if (cart != null && cart.IsSuccess && cart.Value != null)
                {
                    var converted = await _cartService.ConvertCartAsync(currentOrder.CartId);
                    if (converted.Value)
                    {
                        await _cartService.ClearCartAsync(currentOrder.CartId, currentOrder.UserId, null);
                    }
                }
            }
        }

        private static void HydratePaymentFromIntent(Payment payment, StripePaymentIntentResult intent)
        {
            payment.Provider = ProviderName;
            payment.ProviderTransactionId = intent.Id;

            if (!string.IsNullOrWhiteSpace(intent.PaymentMethodId))
            {
                payment.ProviderPaymentMethodId = intent.PaymentMethodId;
            }

            if (!string.IsNullOrWhiteSpace(intent.CardLast4))
            {
                payment.CardLast4 = intent.CardLast4;
            }

            if (!string.IsNullOrWhiteSpace(intent.CardBrand))
            {
                payment.CardBrand = CultureInfo.InvariantCulture.TextInfo.ToTitleCase(intent.CardBrand.ToLowerInvariant());
            }

            payment.Method = MapPaymentMethod(intent.PaymentMethodType, intent.CardFunding);

            payment.PayerEmail = FirstNonEmpty(intent.PayerEmail, payment.PayerEmail);
            payment.PayerName = FirstNonEmpty(intent.PayerName, payment.PayerName);
            payment.BillingAddress1 = FirstNonEmpty(intent.BillingAddress1, payment.BillingAddress1);
            payment.BillingAddress2 = FirstNonEmpty(intent.BillingAddress2, payment.BillingAddress2);
            payment.BillingCity = FirstNonEmpty(intent.BillingCity, payment.BillingCity);
            payment.BillingState = FirstNonEmpty(intent.BillingState, payment.BillingState);
            payment.BillingPostalCode = FirstNonEmpty(intent.BillingPostalCode, payment.BillingPostalCode);
            payment.BillingCountry = FirstNonEmpty(intent.BillingCountry, payment.BillingCountry);

            if (intent.ProcessingFee.HasValue)
            {
                payment.ProcessingFee = intent.ProcessingFee.Value;
                payment.NetAmount = Math.Max(0m, payment.Amount - intent.ProcessingFee.Value);
            }
        }

        private static PaymentMethod MapPaymentMethod(string? paymentMethodType, string? cardFunding)
        {
            if (string.Equals(paymentMethodType, "card", StringComparison.OrdinalIgnoreCase))
            {
                return string.Equals(cardFunding, "debit", StringComparison.OrdinalIgnoreCase)
                    ? PaymentMethod.DebitCard
                    : PaymentMethod.CreditCard;
            }

            return (paymentMethodType ?? string.Empty).ToLowerInvariant() switch
            {
                "link" or "apple_pay" or "google_pay" or "amazon_pay" or "cashapp" => PaymentMethod.DigitalWallet,
                "us_bank_account" or "sepa_debit" or "acss_debit" or "bacs_debit" => PaymentMethod.BankTransfer,
                "paypal" => PaymentMethod.PayPal,
                _ => PaymentMethod.CreditCard
            };
        }

        private static bool IsReusableStripeStatus(string? status)
        {
            return string.Equals(status, "requires_payment_method", StringComparison.OrdinalIgnoreCase)
                || string.Equals(status, "requires_confirmation", StringComparison.OrdinalIgnoreCase)
                || string.Equals(status, "requires_action", StringComparison.OrdinalIgnoreCase);
        }

        private static void ApplyBillingFallback(Payment payment, CreateStripePaymentIntentRequest request, OrderResponse order)
        {
            payment.PayerEmail = FirstNonEmpty(request.PayerEmail, payment.PayerEmail, order.CustomerEmail);
            payment.PayerName = FirstNonEmpty(request.PayerName, payment.PayerName, order.ShippingName);
            payment.BillingAddress1 = FirstNonEmpty(request.BillingAddress1, payment.BillingAddress1, order.ShippingAddress1);
            payment.BillingAddress2 = FirstNonEmpty(request.BillingAddress2, payment.BillingAddress2, order.ShippingAddress2);
            payment.BillingCity = FirstNonEmpty(request.BillingCity, payment.BillingCity, order.ShippingCity);
            payment.BillingState = FirstNonEmpty(request.BillingState, payment.BillingState, order.ShippingState);
            payment.BillingPostalCode = FirstNonEmpty(request.BillingPostalCode, payment.BillingPostalCode, order.ShippingPostalCode);
            payment.BillingCountry = FirstNonEmpty(request.BillingCountry, payment.BillingCountry, order.ShippingCountry, "US");
        }

        private static Dictionary<string, string> BuildMetadata(OrderResponse order, int userId, string transactionId)
        {
            var metadata = new Dictionary<string, string>
            {
                ["order_id"] = order.Id.ToString(CultureInfo.InvariantCulture),
                ["user_id"] = userId.ToString(CultureInfo.InvariantCulture),
                ["transaction_id"] = transactionId
            };

            if (!string.IsNullOrWhiteSpace(order.ReferenceNumber))
            {
                metadata["order_reference"] = order.ReferenceNumber;
            }

            return metadata;
        }

        private static long ToMinorUnits(decimal amount) =>
            Convert.ToInt64(Math.Round(amount * 100m, MidpointRounding.AwayFromZero));

        private static decimal EstimateStripeFee(decimal amount) =>
            Math.Round(amount * 0.029m + 0.30m, 2, MidpointRounding.AwayFromZero);

        private static string GenerateTransactionId()
        {
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var randomPart = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
            return $"PAY-{timestamp}-{randomPart}";
        }

        private static string? FirstNonEmpty(params string?[] candidates)
        {
            foreach (var candidate in candidates)
            {
                if (!string.IsNullOrWhiteSpace(candidate))
                {
                    return candidate.Trim();
                }
            }
            return null;
        }

        private static ApplicationResponse<T> Fail<T>(string message) =>
            new()
            {
                IsSuccess = false,
                ErrorMessage = message
            };
    }
}
