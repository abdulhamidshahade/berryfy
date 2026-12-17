using Berryfy.Application.Dtos;
using Berryfy.Application.Services.Interfaces.CouponServiceInterfaces;
using Berryfy.Application.Services.Interfaces.InventoryServiceInterfaces;
using Berryfy.Application.Services.Interfaces.OrchestrationServiceInterfaces;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Berryfy.Domain.Constants;
using Berryfy.Domain.Repositories;
using Berryfy.Domain.Repositories.OrderInterfaces;
using Berryfy.Domain.Repositories.PaymentInterfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Berryfy.Application.Services.Concretes.OrchestrationServiceConcretes
{
    public class RefundOrchestrationService : IRefundOrchestrationService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly IPaymentRepository _paymentRepository;
        private readonly IInventoryService _inventoryService;
        private readonly IUserCouponService _userCouponService;
        private readonly IPaymentService _paymentService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<RefundOrchestrationService> _logger;

        public RefundOrchestrationService(
            IOrderRepository orderRepository,
            IPaymentRepository paymentRepository,
            IInventoryService inventoryService,
            IUserCouponService userCouponService,
            IPaymentService paymentService,
            IUnitOfWork unitOfWork,
            ILogger<RefundOrchestrationService> logger)
        {
            _orderRepository = orderRepository;
            _paymentRepository = paymentRepository;
            _inventoryService = inventoryService;
            _userCouponService = userCouponService;
            _paymentService = paymentService;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        public async Task<ApplicationResponse<RefundResult>> ProcessRefundAsync(int orderId, string reason, decimal? refundAmount = null, int? performedByUserId = null)
        {
            var result = new RefundResult();

            try
            {
                _logger.LogInformation("Starting refund process for order {OrderId}", orderId);

                var order =  _orderRepository.GetOrderByIdAsync(orderId).GetAwaiter().GetResult().Value;
                if (order == null)
                {
                    result.ErrorMessage = "Order not found";
                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = "Order not found"
                    };
                }

                if (order.Status != OrderStatus.Completed && order.Status != OrderStatus.Delivered)
                {
                    result.ErrorMessage = $"Cannot refund order with status {order.Status}. Only Completed or Delivered orders can be refunded.";
                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = $"Cannot refund order with status {order.Status}. Only Completed or Delivered orders can be refunded."
                    };
                }

                var payment = _paymentRepository.GetByOrderIdAsync(orderId).GetAwaiter().GetResult().Value;
                if (payment == null)
                {
                    result.ErrorMessage = "Payment not found for this order";
                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = "Payment not found for this order"
                    };
                }

                if (payment.Status is not (PaymentStatus.Completed or PaymentStatus.PartiallyRefunded))
                {
                    result.ErrorMessage = $"Cannot refund payment with status {payment.Status}. Only completed or partially refunded payments can be refunded.";
                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = result.ErrorMessage
                    };
                }

                var remainingRefundable = Math.Round(payment.Amount - payment.RefundedAmount, 2, MidpointRounding.AwayFromZero);
                var amountToRefund = refundAmount ?? remainingRefundable;
                if (amountToRefund <= 0 || amountToRefund > order.Total || amountToRefund > remainingRefundable)
                {
                    result.ErrorMessage = "Refund amount must be positive and cannot exceed the order total or remaining refundable payment amount";
                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = result.ErrorMessage
                    };
                }

                var isFullRefund = Math.Round(payment.RefundedAmount + amountToRefund, 2, MidpointRounding.AwayFromZero) >= payment.Amount;

                // Start the raw ADO.NET transaction
                await _unitOfWork.BeginTransactionAsync();

                try
                {
                    _logger.LogDebug("Processing payment refund for order {OrderId}", orderId);
                    var paymentRefundResult = _paymentService.RefundPaymentAsync(payment.Id, amountToRefund, reason).GetAwaiter().GetResult();

                    if (!paymentRefundResult.IsSuccess || paymentRefundResult.Value?.Success != true)
                    {
                        await _unitOfWork.RollbackTransactionAsync();
                        result.ErrorMessage = "Payment refund failed";
                        return new ApplicationResponse<RefundResult>
                        {
                            Value = result,
                            IsSuccess = false,
                            ErrorMessage = "Payment refund failed"
                        };
                    }

                    // A partial monetary refund does not imply that any items were returned.
                    if (!isFullRefund)
                    {
                        if (!await _unitOfWork.CommitTransactionAsync())
                        {
                            await _unitOfWork.RollbackTransactionAsync();
                            result.ErrorMessage = "Failed to commit refund transaction";
                            return new ApplicationResponse<RefundResult>
                            {
                                Value = result,
                                IsSuccess = false,
                                ErrorMessage = "Failed to commit refund transaction"
                            };
                        }

                        result.PaymentRefunded = true;
                        result.RefundedAmount = amountToRefund;
                        result.IsSuccess = true;
                        return new ApplicationResponse<RefundResult>
                        {
                            Value = result,
                            IsSuccess = true
                        };
                    }

                    _logger.LogDebug("Restoring inventory for refunded order {OrderId}", orderId);
                    foreach (var item in order.OrderItems)
                    {
                        var inventoryRestored = _inventoryService.AddStockAsync(
                            item.ProductId,
                            item.Quantity,
                            $"Stock returned from refunded order {order.ReferenceNumber}: {reason}",
                            performedByUserId).GetAwaiter().GetResult().Value;

                        if (!inventoryRestored)
                        {
                            throw new InvalidOperationException($"Failed to restore inventory for product {item.ProductId}");
                        }
                    }

                    _logger.LogDebug("Reverting coupon usage for refunded order {OrderId}", orderId);
                    var couponsReverted = false;
                    if (order.UserId > 0)
                    {
                        var couponIds = _userCouponService.GetCouponIdsUsedInOrderAsync(orderId).GetAwaiter().GetResult().Value;
                        foreach (var couponId in couponIds)
                        {
                            var couponReverted = _userCouponService.RevertCouponUsageAsync(
                                order.UserId,
                                couponId,
                                orderId).GetAwaiter().GetResult().Value;

                            if (!couponReverted)
                            {
                                throw new InvalidOperationException($"Failed to revert coupon {couponId} usage");
                            }
                            else
                            {
                                couponsReverted = true;
                            }
                        }
                    }

                    _logger.LogDebug("Updating order status to Refunded for order {OrderId}", orderId);
                    order.Status = OrderStatus.Refunded;
                    order.UpdatedAt = DateTime.UtcNow;

                    var orderUpdated = _orderRepository.UpdateOrderStatusAsync(order.Id, order.Status).GetAwaiter().GetResult().Value;
                    if (!orderUpdated)
                    {
                        await _unitOfWork.RollbackTransactionAsync();
                        result.ErrorMessage = "Failed to update order status to Refunded";
                        return new ApplicationResponse<RefundResult>
                        {
                            Value = result,
                            IsSuccess = false,
                            ErrorMessage = "Failed to update order status to Refunded"
                        };
                    }

                    var committed = await _unitOfWork.CommitTransactionAsync();
                    if (!committed)
                    {
                        await _unitOfWork.RollbackTransactionAsync();
                        result.ErrorMessage = "Failed to commit refund transaction";
                        return new ApplicationResponse<RefundResult>
                        {
                            Value = result,
                            IsSuccess = false,
                            ErrorMessage = "Failed to commit refund transaction"
                        };
                    }

                    result.IsSuccess = true;
                    result.PaymentRefunded = true;
                    result.RefundedAmount = amountToRefund;
                    result.InventoryRestored = order.OrderItems.Count > 0;
                    result.CouponsReverted = couponsReverted;
                    _logger.LogInformation("Successfully processed refund for order {OrderId}, amount {RefundAmount}",
                        orderId, amountToRefund);

                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = true
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error during refund transaction for order {OrderId}", orderId);
                    await _unitOfWork.RollbackTransactionAsync();
                    result.CouponsReverted = false;
                    result.ErrorMessage = $"Refund transaction failed: {ex.Message}";

                    return new ApplicationResponse<RefundResult>
                    {
                        Value = result,
                        IsSuccess = false,
                        ErrorMessage = "Failed to update order status to Refunded"
                    };
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error during refund for order {OrderId}", orderId);
                result.ErrorMessage = $"Unexpected error: {ex.Message}";
                return new ApplicationResponse<RefundResult>
                {
                    Value = result,
                    IsSuccess = false,
                    ErrorMessage = "Failed to update order status to Refunded"
                };
            }
        }
    }
}
