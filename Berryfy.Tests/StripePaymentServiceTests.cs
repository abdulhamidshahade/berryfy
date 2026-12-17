using Berryfy.Application.Dtos;
using Berryfy.Application.Dtos.OrderDtos.Requests;
using Berryfy.Application.Dtos.OrderDtos.Responses;
using Berryfy.Application.Dtos.PaymentDtos.Requests;
using Berryfy.Application.Dtos.ShoppingCartDtos.Requests;
using Berryfy.Application.Dtos.ShoppingCartDtos.Responses;
using Berryfy.Application.Services.Concretes.PaymentConcretes;
using Berryfy.Application.Services.Interfaces.OrderServiceInterfaces;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Berryfy.Application.Services.Interfaces.ShoppingCartServiceInterfaces;
using Berryfy.Domain.Constants;
using Berryfy.Domain.Entities;
using Berryfy.Domain.Entities.OrderEntities;
using Berryfy.Domain.Entities.PaymentEntities;
using Berryfy.Domain.Entities.ShoppingCartEntities;
using Berryfy.Domain.Repositories.PaymentInterfaces;
using Microsoft.Extensions.Logging.Abstractions;

namespace Berryfy.Tests
{
    public class StripePaymentServiceTests
    {
        [Fact]
        public async Task CreateOrReusePaymentIntent_UsesAuthoritativeServerOrderTotal_AndPersistsPendingPayment()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 10, userId: 7, total: 49.95m, cartId: 3);

            var result = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest
                {
                    OrderId = order.Id,
                    PayerName = "Ada Lovelace",
                    PayerEmail = "ada@example.com"
                },
                userId: 7,
                sessionId: "sess-1");

            Assert.True(result.IsSuccess);
            Assert.NotNull(result.Value);
            Assert.Equal(49.95m, result.Value!.Amount);
            Assert.Equal("USD", result.Value.Currency);
            Assert.StartsWith("pi_test_", result.Value.PaymentIntentId);
            Assert.Equal(4995L, harness.Gateway.LastCreateParams!.AmountInMinorUnits);
            Assert.Equal("10", harness.Gateway.LastCreateParams.Metadata["order_id"]);
            Assert.Single(harness.PaymentRepo.Payments);
            Assert.Equal(PaymentStatus.Pending, harness.PaymentRepo.Payments[0].Status);
        }

        [Fact]
        public async Task CreateOrReusePaymentIntent_RejectsOrderBelongingToAnotherUser()
        {
            var harness = new StripeTestHarness();
            harness.SeedOrder(id: 11, userId: 42, total: 25.00m);

            var result = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = 11 },
                userId: 99,
                sessionId: null);

            Assert.False(result.IsSuccess);
            Assert.Equal("FORBIDDEN", result.ErrorMessage);
            Assert.Equal(0, harness.Gateway.CreateCalls);
        }

        [Fact]
        public async Task CreateOrReusePaymentIntent_ReusesExistingOpenIntent_AndUpdatesAmountWhenOrderChanges()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 12, userId: 7, total: 20.00m);

            var first = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 7,
                sessionId: null);

            Assert.True(first.IsSuccess);
            Assert.Equal(1, harness.Gateway.CreateCalls);

            // Simulate order total changing before customer pays
            order.Total = 35.50m;

            var second = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 7,
                sessionId: null);

            Assert.True(second.IsSuccess);
            Assert.Equal(first.Value!.PaymentIntentId, second.Value!.PaymentIntentId);
            Assert.Equal(1, harness.Gateway.CreateCalls);
            Assert.Equal(1, harness.Gateway.UpdateCalls);
            Assert.Equal(3550L, harness.Gateway.Intents[first.Value.PaymentIntentId].Amount);
            Assert.Equal(35.50m, harness.PaymentRepo.Payments[0].Amount);
        }

        [Fact]
        public async Task HandleWebhook_PaymentIntentSucceeded_FinalizesOrderOnce_AndIgnoresDuplicateEvent()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 20, userId: 5, total: 80.00m, cartId: 101);
            var created = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 5,
                sessionId: null);

            var piId = created.Value!.PaymentIntentId;
            harness.Gateway.MarkIntentSucceeded(piId, cardBrand: "visa", cardLast4: "4242", funding: "credit", feeDollars: 2.62m);

            harness.Gateway.NextWebhookEvent = new StripeWebhookEventData
            {
                EventId = "evt_unique_1",
                EventType = "payment_intent.succeeded",
                ProviderObjectId = piId,
                PaymentIntent = harness.Gateway.Intents[piId]
            };

            var firstRun = await harness.StripeService.HandleWebhookAsync("{}", "t=1,v1=valid");
            var duplicateRun = await harness.StripeService.HandleWebhookAsync("{}", "t=1,v1=valid");

            Assert.True(firstRun.IsSuccess);
            Assert.True(duplicateRun.IsSuccess);
            Assert.Equal(1, harness.OrderService.InventoryDeductCalls);
            Assert.True(order.IsPaid);
            Assert.Equal(OrderStatus.Processing, order.Status);
            Assert.Contains(101, harness.CartService.ConvertedCarts);
            Assert.Contains(101, harness.CartService.ClearedCarts);

            var savedPayment = harness.PaymentRepo.Payments[0];
            Assert.Equal(PaymentStatus.Completed, savedPayment.Status);
            Assert.Equal("4242", savedPayment.CardLast4);
            Assert.Equal("Visa", savedPayment.CardBrand);
            Assert.Equal(2.62m, savedPayment.ProcessingFee);
            Assert.Equal(77.38m, savedPayment.NetAmount);
        }

        [Fact]
        public async Task HandleWebhook_RejectsInvalidSignature()
        {
            var harness = new StripeTestHarness();
            harness.Gateway.ThrowOnWebhookVerify = true;

            var result = await harness.StripeService.HandleWebhookAsync("{}", "bad-sig");

            Assert.False(result.IsSuccess);
            Assert.StartsWith("INVALID_SIGNATURE:", result.ErrorMessage);
        }

        [Fact]
        public async Task HandleWebhook_PaymentFailed_UpdatesPaymentWithoutFinalizingOrder()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 21, userId: 5, total: 40.00m);
            var created = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 5,
                sessionId: null);

            var piId = created.Value!.PaymentIntentId;
            var pi = harness.Gateway.Intents[piId];
            pi.Status = "requires_payment_method";
            pi.LastPaymentErrorMessage = "Your card has insufficient funds.";
            pi.LastPaymentErrorCode = "insufficient_funds";

            harness.Gateway.NextWebhookEvent = new StripeWebhookEventData
            {
                EventId = "evt_fail_1",
                EventType = "payment_intent.payment_failed",
                ProviderObjectId = piId,
                PaymentIntent = pi
            };

            var result = await harness.StripeService.HandleWebhookAsync("{}", "sig");

            Assert.True(result.IsSuccess);
            Assert.Equal(0, harness.OrderService.InventoryDeductCalls);
            Assert.False(order.IsPaid);
            Assert.Equal(PaymentStatus.Failed, harness.PaymentRepo.Payments[0].Status);
            Assert.Equal("insufficient_funds", harness.PaymentRepo.Payments[0].FailureReason);
        }

        [Fact]
        public async Task ConfirmPaymentIntent_RefusesToFinalize_WhenAmountReceivedIsLessThanOrderTotal()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 23, userId: 5, total: 99.99m, cartId: 102);
            var created = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 5,
                sessionId: null);

            var piId = created.Value!.PaymentIntentId;
            var pi = harness.Gateway.Intents[piId];
            pi.Status = "succeeded";
            pi.AmountReceived = 5000; // Tampered/underpaid relative to 9999 cents

            var result = await harness.StripeService.ConfirmPaymentIntentAsync(piId, userId: 5, isAdmin: false);

            Assert.False(result.IsSuccess);
            Assert.Equal(0, harness.OrderService.InventoryDeductCalls);
            Assert.False(order.IsPaid);
            Assert.NotEqual(PaymentStatus.Completed, harness.PaymentRepo.Payments[0].Status);
        }

        [Fact]
        public async Task HandleWebhook_ChargeRefunded_AndDisputeCreated_ReconcilePaymentState()
        {
            var harness = new StripeTestHarness();
            var order = harness.SeedOrder(id: 22, userId: 5, total: 100.00m);
            var created = await harness.StripeService.CreateOrReusePaymentIntentAsync(
                new CreateStripePaymentIntentRequest { OrderId = order.Id },
                userId: 5,
                sessionId: null);

            var piId = created.Value!.PaymentIntentId;
            harness.PaymentRepo.Payments[0].Status = PaymentStatus.Completed;

            harness.Gateway.NextWebhookEvent = new StripeWebhookEventData
            {
                EventId = "evt_refund_partial",
                EventType = "charge.refunded",
                ProviderObjectId = piId,
                Charge = new StripeChargeEventData
                {
                    ChargeId = "ch_1",
                    PaymentIntentId = piId,
                    Amount = 10000,
                    AmountRefunded = 3000,
                    Refunded = false
                }
            };

            var partialResult = await harness.StripeService.HandleWebhookAsync("{}", "sig");
            Assert.True(partialResult.IsSuccess);
            Assert.Equal(PaymentStatus.PartiallyRefunded, harness.PaymentRepo.Payments[0].Status);
            Assert.Equal(30.00m, harness.PaymentRepo.Payments[0].RefundedAmount);

            harness.Gateway.NextWebhookEvent = new StripeWebhookEventData
            {
                EventId = "evt_dispute_1",
                EventType = "charge.dispute.created",
                ProviderObjectId = piId,
                Dispute = new StripeDisputeEventData
                {
                    DisputeId = "dp_1",
                    PaymentIntentId = piId,
                    Reason = "fraudulent",
                    Status = "needs_response"
                }
            };

            var disputeResult = await harness.StripeService.HandleWebhookAsync("{}", "sig");
            Assert.True(disputeResult.IsSuccess);
            Assert.Equal(PaymentStatus.Disputed, harness.PaymentRepo.Payments[0].Status);
        }

        [Fact]
        public async Task RefundPaymentAsync_SupportsIncrementalPartialRefunds_AndBlocksOverRefund()
        {
            var harness = new StripeTestHarness();
            var payment = new Payment
            {
                Id = 1,
                UserId = 5,
                OrderId = 30,
                TransactionId = "PAY-1",
                Provider = "stripe",
                ProviderTransactionId = "pi_test_refund",
                Status = PaymentStatus.Completed,
                Method = PaymentMethod.CreditCard,
                Amount = 100.00m,
                Currency = "USD"
            };
            harness.PaymentRepo.Payments.Add(payment);

            var firstRefund = await harness.PaymentService.RefundPaymentAsync(1, 40.00m, "Customer Request");
            Assert.True(firstRefund.IsSuccess);
            Assert.Equal(PaymentStatus.PartiallyRefunded, payment.Status);
            Assert.Equal(40.00m, payment.RefundedAmount);

            var overRefund = await harness.PaymentService.RefundPaymentAsync(1, 70.00m, "Customer Request");
            Assert.False(overRefund.IsSuccess);

            var finalRefund = await harness.PaymentService.RefundPaymentAsync(1, 60.00m, "Customer Request");
            Assert.True(finalRefund.IsSuccess);
            Assert.Equal(PaymentStatus.Refunded, payment.Status);
            Assert.Equal(100.00m, payment.RefundedAmount);
            Assert.Equal(2, harness.Gateway.RefundCalls);
        }

        private sealed class StripeTestHarness
        {
            public InMemoryPaymentRepository PaymentRepo { get; } = new();
            public InMemoryWebhookRepository WebhookRepo { get; } = new();
            public FakeOrderService OrderService { get; } = new();
            public FakeCartService CartService { get; } = new();
            public FakeStripeGateway Gateway { get; } = new();
            public StripePaymentService StripeService { get; }
            public PaymentService PaymentService { get; }

            public StripeTestHarness()
            {
                StripeService = new StripePaymentService(
                    PaymentRepo,
                    WebhookRepo,
                    WebhookRepo,
                    OrderService,
                    CartService,
                    Gateway,
                    NullLogger<StripePaymentService>.Instance);

                PaymentService = new PaymentService(
                    PaymentRepo,
                    Gateway,
                    NullLogger<PaymentService>.Instance);
            }

            public OrderResponse SeedOrder(int id, int userId, decimal total, int cartId = 0)
            {
                var order = new OrderResponse
                {
                    Id = id,
                    UserId = userId,
                    CartId = cartId,
                    Status = OrderStatus.Pending,
                    IsPaid = false,
                    SubTotal = total,
                    Total = total,
                    CustomerEmail = $"user{userId}@example.com",
                    ReferenceNumber = $"ORD-{id}"
                };
                OrderService.Orders[id] = order;
                if (cartId > 0)
                {
                    CartService.PendingCarts[cartId] = new CartResponse { Id = cartId, UserId = userId, Status = CartStatus.PendingPayment };
                }
                return order;
            }
        }

        private sealed class FakeStripeGateway : IStripeGateway
        {
            private int _counter;
            public bool IsConfigured => true;
            public bool IsWebhookConfigured => true;
            public string PublishableKey => "pk_test_fake";
            public string DefaultCurrency => "usd";

            public int CreateCalls { get; private set; }
            public int UpdateCalls { get; private set; }
            public int RefundCalls { get; private set; }
            public bool ThrowOnWebhookVerify { get; set; }
            public StripeCreatePaymentIntentParams? LastCreateParams { get; private set; }
            public StripeWebhookEventData? NextWebhookEvent { get; set; }
            public Dictionary<string, StripePaymentIntentResult> Intents { get; } = new();

            public Task<StripePaymentIntentResult> CreatePaymentIntentAsync(
                StripeCreatePaymentIntentParams request,
                string idempotencyKey,
                CancellationToken cancellationToken = default)
            {
                CreateCalls++;
                LastCreateParams = request;
                var id = $"pi_test_{++_counter}";
                var intent = new StripePaymentIntentResult
                {
                    Id = id,
                    ClientSecret = $"{id}_secret_test",
                    Status = "requires_payment_method",
                    Amount = request.AmountInMinorUnits,
                    AmountReceived = 0,
                    Currency = request.Currency.ToUpperInvariant(),
                    PayerEmail = request.ReceiptEmail,
                    Metadata = new Dictionary<string, string>(request.Metadata)
                };
                Intents[id] = intent;
                return Task.FromResult(intent);
            }

            public Task<StripePaymentIntentResult?> GetPaymentIntentAsync(
                string paymentIntentId,
                CancellationToken cancellationToken = default)
            {
                Intents.TryGetValue(paymentIntentId, out var intent);
                return Task.FromResult(intent);
            }

            public Task<StripePaymentIntentResult> UpdatePaymentIntentAsync(
                string paymentIntentId,
                long amountInMinorUnits,
                string? receiptEmail,
                Dictionary<string, string>? metadata,
                CancellationToken cancellationToken = default)
            {
                UpdateCalls++;
                var intent = Intents[paymentIntentId];
                intent.Amount = amountInMinorUnits;
                intent.PayerEmail = receiptEmail;
                if (metadata != null)
                {
                    intent.Metadata = new Dictionary<string, string>(metadata);
                }
                return Task.FromResult(intent);
            }

            public Task<StripeRefundResult> CreateRefundAsync(
                StripeCreateRefundParams request,
                string idempotencyKey,
                CancellationToken cancellationToken = default)
            {
                RefundCalls++;
                return Task.FromResult(new StripeRefundResult
                {
                    Success = true,
                    RefundId = $"re_test_{RefundCalls}",
                    Status = "succeeded",
                    AmountInMinorUnits = request.AmountInMinorUnits
                });
            }

            public StripeWebhookEventData ParseAndVerifyWebhook(string payload, string signatureHeader)
            {
                if (ThrowOnWebhookVerify)
                {
                    throw new InvalidOperationException("Signature mismatch");
                }
                return NextWebhookEvent ?? throw new InvalidOperationException("No webhook configured in fake.");
            }

            public void MarkIntentSucceeded(string piId, string cardBrand, string cardLast4, string funding, decimal feeDollars)
            {
                var intent = Intents[piId];
                intent.Status = "succeeded";
                intent.AmountReceived = intent.Amount;
                intent.PaymentMethodId = "pm_test_1";
                intent.PaymentMethodType = "card";
                intent.CardBrand = cardBrand;
                intent.CardLast4 = cardLast4;
                intent.CardFunding = funding;
                intent.ProcessingFee = feeDollars;
            }
        }

        private sealed class InMemoryWebhookRepository : IStripeWebhookEventRepository, IPaymentLockRepository
        {
            private readonly Dictionary<string, string> _events = new();

            public Task<bool> TryBeginProcessingAsync(string eventId, string eventType, string? providerObjectId, CancellationToken cancellationToken = default)
            {
                if (_events.TryGetValue(eventId, out var status) && status != "failed")
                {
                    return Task.FromResult(false);
                }
                _events[eventId] = "processing";
                return Task.FromResult(true);
            }

            public Task MarkProcessedAsync(string eventId, CancellationToken cancellationToken = default)
            {
                _events[eventId] = "processed";
                return Task.CompletedTask;
            }

            public Task MarkFailedAsync(string eventId, string errorMessage, CancellationToken cancellationToken = default)
            {
                _events[eventId] = "failed";
                return Task.CompletedTask;
            }

            public Task<IAsyncDisposable> AcquireOrderPaymentLockAsync(int orderId, CancellationToken cancellationToken = default) =>
                Task.FromResult<IAsyncDisposable>(new NoopDisposable());

            private sealed class NoopDisposable : IAsyncDisposable
            {
                public ValueTask DisposeAsync() => ValueTask.CompletedTask;
            }
        }

        private sealed class InMemoryPaymentRepository : IPaymentRepository
        {
            public List<Payment> Payments { get; } = new();
            private int _nextId = 1;

            public Task<InfrastructureResponse<Payment?>> GetByIdAsync(int id)
            {
                var p = Payments.FirstOrDefault(x => x.Id == id);
                return Task.FromResult(new InfrastructureResponse<Payment?> { IsSuccess = p != null, Value = p, Message = "" });
            }

            public Task<InfrastructureResponse<Payment?>> GetByTransactionIdAsync(string transactionId)
            {
                var p = Payments.FirstOrDefault(x => x.TransactionId == transactionId);
                return Task.FromResult(new InfrastructureResponse<Payment?> { IsSuccess = p != null, Value = p, Message = "" });
            }

            public Task<InfrastructureResponse<Payment?>> GetByProviderTransactionIdAsync(string providerTransactionId)
            {
                var p = Payments.FirstOrDefault(x => x.ProviderTransactionId == providerTransactionId);
                return Task.FromResult(new InfrastructureResponse<Payment?> { IsSuccess = p != null, Value = p, Message = "" });
            }

            public Task<InfrastructureResponse<Payment?>> GetByOrderIdAsync(int orderId)
            {
                var p = Payments.Where(x => x.OrderId == orderId).OrderByDescending(x => x.Id).FirstOrDefault();
                return Task.FromResult(new InfrastructureResponse<Payment?> { IsSuccess = p != null, Value = p, Message = "" });
            }

            public Task<InfrastructureResponse<Payment>> CreateAsync(Payment payment)
            {
                if (payment.Id == 0) payment.Id = _nextId++;
                payment.CreatedAt = DateTime.UtcNow;
                payment.UpdatedAt = DateTime.UtcNow;
                Payments.Add(payment);
                return Task.FromResult(new InfrastructureResponse<Payment> { IsSuccess = true, Value = payment, Message = "" });
            }

            public Task<InfrastructureResponse<Payment>> UpdateAsync(Payment payment)
            {
                payment.UpdatedAt = DateTime.UtcNow;
                return Task.FromResult(new InfrastructureResponse<Payment> { IsSuccess = true, Value = payment, Message = "" });
            }

            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetAllAsync() =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments, Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetByUserIdAsync(int userId) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments.Where(x => x.UserId == userId), Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetByStatusAsync(PaymentStatus status) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments.Where(x => x.Status == status), Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetByDateRangeAsync(DateTime startDate, DateTime endDate) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments, Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetPaginatedAsync(int pageNumber, int pageSize) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments, Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> GetPaginatedByUserIdAsync(int userId, int pageNumber, int pageSize) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments.Where(x => x.UserId == userId), Message = "" });
            public Task<InfrastructureResponse<bool>> DeleteAsync(int id) =>
                Task.FromResult(new InfrastructureResponse<bool> { IsSuccess = true, Value = Payments.RemoveAll(x => x.Id == id) > 0, Message = "" });
            public Task<InfrastructureResponse<int>> GetTotalCountAsync() =>
                Task.FromResult(new InfrastructureResponse<int> { IsSuccess = true, Value = Payments.Count, Message = "" });
            public Task<InfrastructureResponse<int>> GetCountByUserIdAsync(int userId) =>
                Task.FromResult(new InfrastructureResponse<int> { IsSuccess = true, Value = Payments.Count(x => x.UserId == userId), Message = "" });
            public Task<InfrastructureResponse<int>> GetCountByStatusAsync(PaymentStatus status) =>
                Task.FromResult(new InfrastructureResponse<int> { IsSuccess = true, Value = Payments.Count(x => x.Status == status), Message = "" });
            public Task<InfrastructureResponse<decimal>> GetTotalAmountByUserIdAsync(int userId) =>
                Task.FromResult(new InfrastructureResponse<decimal> { IsSuccess = true, Value = Payments.Where(x => x.UserId == userId).Sum(x => x.Amount), Message = "" });
            public Task<InfrastructureResponse<decimal>> GetTotalAmountByDateRangeAsync(DateTime startDate, DateTime endDate) =>
                Task.FromResult(new InfrastructureResponse<decimal> { IsSuccess = true, Value = Payments.Sum(x => x.Amount), Message = "" });
            public Task<InfrastructureResponse<IEnumerable<Payment>>> SearchAsync(string searchTerm, int pageNumber, int pageSize) =>
                Task.FromResult(new InfrastructureResponse<IEnumerable<Payment>> { IsSuccess = true, Value = Payments, Message = "" });
        }

        private sealed class FakeOrderService : IOrderService
        {
            public Dictionary<int, OrderResponse> Orders { get; } = new();
            public int InventoryDeductCalls { get; private set; }

            public Task<ApplicationResponse<OrderResponse?>> GetOrderByIdAsync(int orderId)
            {
                Orders.TryGetValue(orderId, out var order);
                return Task.FromResult(new ApplicationResponse<OrderResponse?> { IsSuccess = order != null, Value = order });
            }

            public Task<ApplicationResponse<bool>> DeductInventoryForPaidOrderAsync(int orderId)
            {
                InventoryDeductCalls++;
                return Task.FromResult(new ApplicationResponse<bool> { IsSuccess = true, Value = true });
            }

            public Task<ApplicationResponse<bool>> UpdateOrderPaymentStatusAsync(Order order, PaymentStatus paymentStatus)
            {
                if (Orders.TryGetValue(order.Id, out var existing))
                {
                    existing.IsPaid = paymentStatus == PaymentStatus.Completed;
                }
                return Task.FromResult(new ApplicationResponse<bool> { IsSuccess = true, Value = true });
            }

            public Task<ApplicationResponse<bool>> UpdateOrderStatusAsync(Order order, OrderStatus newStatus)
            {
                if (Orders.TryGetValue(order.Id, out var existing))
                {
                    existing.Status = newStatus;
                }
                return Task.FromResult(new ApplicationResponse<bool> { IsSuccess = true, Value = true });
            }

            public Task<ApplicationResponse<Order?>> CreateOrderFromCartAsync(int cartId, CreateOrder request) => throw new NotImplementedException();
            public Task<ApplicationResponse<Order?>> GetOrderByReferenceNumberAsync(string referenceNumber) => throw new NotImplementedException();
            public Task<ApplicationResponse<List<OrderResponse>>> GetUserOrdersAsync(int userId, int page = 1, int pageSize = 10) => throw new NotImplementedException();
            public Task<ApplicationResponse<List<OrderResponse>>> GetAllOrdersAsync(int page = 1, int pageSize = 50) => throw new NotImplementedException();
            public Task<ApplicationResponse<List<Order>>> GetOrdersByStatusAsync(OrderStatus status, int page = 1, int pageSize = 10) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> CancelOrderAsync(int orderId, string reason) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> RefundOrderAsync(int orderId, string reason) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> ProcessOrderAsync(int orderId) => throw new NotImplementedException();
            public Task<ApplicationResponse<OrderTotal>> CalculateOrderTotalsAsync(int cartId) => throw new NotImplementedException();
            public Task<ApplicationResponse<string>> GenerateUniqueReferenceNumberAsync() => throw new NotImplementedException();
            public Task<ApplicationResponse<Order?>> GetOrderByCartIdAsync(int cartId) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> SyncOrderWithCartAsync(int orderId, int cartId) => throw new NotImplementedException();
        }

        private sealed class FakeCartService : ICartService
        {
            public Dictionary<int, CartResponse> PendingCarts { get; } = new();
            public HashSet<int> ConvertedCarts { get; } = new();
            public HashSet<int> ClearedCarts { get; } = new();

            public Task<ApplicationResponse<CartResponse>> GetCartByIdAsync(int cartId, CartStatus status)
            {
                PendingCarts.TryGetValue(cartId, out var cart);
                return Task.FromResult(new ApplicationResponse<CartResponse> { IsSuccess = cart != null, Value = cart });
            }

            public Task<ApplicationResponse<bool>> ConvertCartAsync(int cartId)
            {
                ConvertedCarts.Add(cartId);
                return Task.FromResult(new ApplicationResponse<bool> { IsSuccess = true, Value = true });
            }

            public Task<ApplicationResponse<bool>> ClearCartAsync(int cartId, int? userId, string? sessionId)
            {
                ClearedCarts.Add(cartId);
                return Task.FromResult(new ApplicationResponse<bool> { IsSuccess = true, Value = true });
            }

            public Task<ApplicationResponse<CartResponse>> GetCartByUserIdAsync(int userId, CartStatus? status = CartStatus.Active) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> GetCartBySessionIdAsync(string sessionId, CartStatus? status = CartStatus.Active) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartItemResponse>> GetItemAsync(int cartId, int productId) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> CreateCartAsync(int? userId, string? sessionId) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse?>> AddItemAsync(int cartId, int? userId, string? sessionId, int productId, int quantity) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> UpdateItemQuantityAsync(int cartId, int? userId, string? sessionId, int productId, int quantity) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> RemoveItemAsync(int cartId, int? userId, string? sessionId, int productId) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> CompleteCartAsync(int cartId, int? userId) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> UpdateCartStatusAsync(int cartId, CartStatus status) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> ReactivateCartAsync(int cartId, int orderId) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> HandleAbandonedCartAsync(int cartId) => throw new NotImplementedException();
            public Task<ApplicationResponse<int>> CleanupExpiredCartsAsync() => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> RefreshCartAsync(int cartId) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> ApplyCouponAsync(int cartId, int? userId, string couponCode) => throw new NotImplementedException();
            public Task<ApplicationResponse<CartResponse>> RemoveCouponAsync(int cartId, int? userId, string? sessionId, int couponId) => throw new NotImplementedException();
            public Task<ApplicationResponse<bool>> MergeCartAsync(int userId, string sessionId) => throw new NotImplementedException();
            public Task<ApplicationResponse<List<CartItemResponse>>> GetItemsRelatedToCartId(int cartId) => throw new NotImplementedException();
        }
    }
}
