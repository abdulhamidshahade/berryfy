using System.Globalization;
using Berryfy.Application.Dtos;
using Berryfy.Application.Dtos.PaymentDtos.Responses;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Berryfy.Domain.Constants;
using Berryfy.Domain.Repositories.PaymentInterfaces;
using Microsoft.Extensions.Logging;

namespace Berryfy.Application.Services.Concretes.PaymentConcretes
{
    public class PaymentService : IPaymentService
    {
        private readonly IPaymentRepository _paymentRepository;
        private readonly IStripeGateway _stripeGateway;
        private readonly ILogger<PaymentService> _logger;

        public PaymentService(
            IPaymentRepository paymentRepository,
            IStripeGateway stripeGateway,
            ILogger<PaymentService> logger)
        {
            _paymentRepository = paymentRepository;
            _stripeGateway = stripeGateway;
            _logger = logger;
        }

        public async Task<ApplicationResponse<PaymentResponse>> GetPaymentByIdAsync(int id)
        {
            try
            {
                var payment = (await _paymentRepository.GetByIdAsync(id)).Value;
                if (payment == null)
                {
                    return new ApplicationResponse<PaymentResponse>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment not found"
                    };
                }

                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payment)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payment by ID: {PaymentId}", id);
                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payment"
                };
            }
        }

        public async Task<ApplicationResponse<PaymentResponse>> GetPaymentByTransactionIdAsync(string transactionId)
        {
            try
            {
                var payment = (await _paymentRepository.GetByTransactionIdAsync(transactionId)).Value;
                if (payment == null)
                {
                    return new ApplicationResponse<PaymentResponse>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment not found"
                    };
                }

                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payment)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payment by transaction ID: {TransactionId}", transactionId);
                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payment"
                };
            }
        }

        public async Task<ApplicationResponse<PaymentResponse>> GetPaymentByOrderIdAsync(int orderId)
        {
            try
            {
                var payment = (await _paymentRepository.GetByOrderIdAsync(orderId)).Value;
                if (payment == null)
                {
                    return new ApplicationResponse<PaymentResponse>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment not found for this order"
                    };
                }

                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payment)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payment by order ID: {OrderId}", orderId);
                return new ApplicationResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payment"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetAllPaymentsAsync()
        {
            try
            {
                var payments = (await _paymentRepository.GetAllAsync()).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting all payments");
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payments"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetPaymentsByUserIdAsync(int userId)
        {
            try
            {
                var payments = (await _paymentRepository.GetByUserIdAsync(userId)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payments by user ID: {UserId}", userId);
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving user payments"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetPaymentsByStatusAsync(PaymentStatus status)
        {
            try
            {
                var payments = (await _paymentRepository.GetByStatusAsync(status)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payments by status: {Status}", status);
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payments by status"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetPaymentsByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            try
            {
                var payments = (await _paymentRepository.GetByDateRangeAsync(startDate, endDate)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payments by date range");
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving payments by date range"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetPaginatedPaymentsAsync(int pageNumber, int pageSize)
        {
            try
            {
                var payments = (await _paymentRepository.GetPaginatedAsync(pageNumber, pageSize)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting paginated payments");
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving paginated payments"
                };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> GetPaginatedPaymentsByUserIdAsync(int userId, int pageNumber, int pageSize)
        {
            try
            {
                var payments = (await _paymentRepository.GetPaginatedByUserIdAsync(userId, pageNumber, pageSize)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting paginated payments by user ID: {UserId}", userId);
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while retrieving user payments"
                };
            }
        }

        public async Task<ApplicationResponse<PaymentResponseDto>> UpdatePaymentStatusAsync(int id, PaymentStatus status, string? notes = null)
        {
            try
            {
                var payment = (await _paymentRepository.GetByIdAsync(id)).Value;
                if (payment == null)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment not found"
                    };
                }

                payment.Status = status;
                payment.Notes = notes ?? payment.Notes;

                switch (status)
                {
                    case PaymentStatus.Completed:
                        payment.CompletedAt = DateTime.UtcNow;
                        break;
                    case PaymentStatus.Failed:
                        payment.FailedAt = DateTime.UtcNow;
                        break;
                    case PaymentStatus.Refunded:
                        payment.RefundedAt = DateTime.UtcNow;
                        break;
                }

                var updatedPayment = (await _paymentRepository.UpdateAsync(payment)).Value;
                var paymentDto = PaymentResponse.MapFromPayment(updatedPayment);

                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = true,
                    Value = new PaymentResponseDto
                    {
                        Success = true,
                        Message = "Payment status updated successfully",
                        Payment = paymentDto,
                        TransactionId = payment.TransactionId,
                        Status = payment.Status
                    }
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating payment status for ID: {PaymentId}", id);
                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while updating payment status"
                };
            }
        }

        public async Task<ApplicationResponse<PaymentResponseDto>> RefundPaymentAsync(int id, decimal? refundAmount = null, string? reason = null)
        {
            try
            {
                var payment = (await _paymentRepository.GetByIdAsync(id)).Value;
                if (payment == null)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment not found"
                    };
                }

                if (payment.Status is not (PaymentStatus.Completed or PaymentStatus.PartiallyRefunded))
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Only completed or partially refunded payments can be refunded"
                    };
                }

                var remainingRefundable = Math.Round(payment.Amount - payment.RefundedAmount, 2, MidpointRounding.AwayFromZero);
                if (remainingRefundable <= 0m)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "This payment has already been fully refunded"
                    };
                }

                var amountToRefund = Math.Round(refundAmount ?? remainingRefundable, 2, MidpointRounding.AwayFromZero);
                if (amountToRefund <= 0m || amountToRefund > remainingRefundable)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = $"Refund amount must be positive and cannot exceed the remaining refundable amount (${remainingRefundable:0.00})"
                    };
                }

                if (!string.Equals(payment.Provider, "stripe", StringComparison.OrdinalIgnoreCase) ||
                    string.IsNullOrWhiteSpace(payment.ProviderTransactionId))
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Payment does not have a valid Stripe PaymentIntent reference for refunding"
                    };
                }

                if (!_stripeGateway.IsConfigured)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = "Stripe is not configured on the server"
                    };
                }

                var refundMinorUnits = Convert.ToInt64(Math.Round(amountToRefund * 100m, MidpointRounding.AwayFromZero));
                var alreadyRefundedMinorUnits = Convert.ToInt64(Math.Round(payment.RefundedAmount * 100m, MidpointRounding.AwayFromZero));
                var idempotencyKey = $"berryfy-refund-pay-{payment.Id}-prev-{alreadyRefundedMinorUnits}-amt-{refundMinorUnits}";

                var refundResult = await _stripeGateway.CreateRefundAsync(
                    new StripeCreateRefundParams
                    {
                        PaymentIntentId = payment.ProviderTransactionId,
                        AmountInMinorUnits = refundMinorUnits,
                        Reason = reason,
                        Metadata = new Dictionary<string, string>
                        {
                            ["payment_id"] = payment.Id.ToString(CultureInfo.InvariantCulture),
                            ["transaction_id"] = payment.TransactionId,
                            ["order_id"] = payment.OrderId?.ToString(CultureInfo.InvariantCulture) ?? string.Empty,
                            ["reason"] = reason ?? "Requested by admin"
                        }
                    },
                    idempotencyKey);

                if (!refundResult.Success)
                {
                    return new ApplicationResponse<PaymentResponseDto>
                    {
                        IsSuccess = false,
                        ErrorMessage = refundResult.ErrorMessage ?? "Stripe refund failed"
                    };
                }

                payment.RefundedAmount = Math.Round(payment.RefundedAmount + amountToRefund, 2, MidpointRounding.AwayFromZero);
                payment.Status = payment.RefundedAmount >= payment.Amount
                    ? PaymentStatus.Refunded
                    : PaymentStatus.PartiallyRefunded;
                payment.RefundedAt = DateTime.UtcNow;

                var refundNote = $"Stripe refund {refundResult.RefundId} (${amountToRefund:0.00}): {reason ?? "Admin refund"}";
                payment.Notes = string.IsNullOrWhiteSpace(payment.Notes)
                    ? refundNote
                    : $"{payment.Notes} | {refundNote}";

                var updatedPayment = (await _paymentRepository.UpdateAsync(payment)).Value;
                var paymentDto = PaymentResponse.MapFromPayment(updatedPayment);

                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = true,
                    Value = new PaymentResponseDto
                    {
                        Success = true,
                        Message = "Payment refunded successfully",
                        Payment = paymentDto,
                        TransactionId = payment.TransactionId,
                        Status = payment.Status
                    }
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error refunding payment for ID: {PaymentId}", id);
                return new ApplicationResponse<PaymentResponseDto>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while processing refund"
                };
            }
        }

        public async Task<ApplicationResponse<bool>> DeletePaymentAsync(int id)
        {
            try
            {
                var result = (await _paymentRepository.DeleteAsync(id)).Value;
                return new ApplicationResponse<bool>
                {
                    IsSuccess = result,
                    Value = result
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting payment for ID: {PaymentId}", id);
                return new ApplicationResponse<bool>
                {
                    IsSuccess = false,
                    ErrorMessage = "An error occurred while deleting payment",
                    Value = false
                };
            }
        }

        public async Task<ApplicationResponse<int>> GetTotalPaymentCountAsync()
        {
            try
            {
                var count = (await _paymentRepository.GetTotalCountAsync()).Value;
                return new ApplicationResponse<int> { IsSuccess = true, Value = count };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting total payment count");
                return new ApplicationResponse<int> { IsSuccess = false, ErrorMessage = "An error occurred while retrieving payment count" };
            }
        }

        public async Task<ApplicationResponse<int>> GetPaymentCountByUserIdAsync(int userId)
        {
            try
            {
                var count = (await _paymentRepository.GetCountByUserIdAsync(userId)).Value;
                return new ApplicationResponse<int> { IsSuccess = true, Value = count };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payment count by user ID: {UserId}", userId);
                return new ApplicationResponse<int> { IsSuccess = false, ErrorMessage = "An error occurred while retrieving user payment count" };
            }
        }

        public async Task<ApplicationResponse<int>> GetPaymentCountByStatusAsync(PaymentStatus status)
        {
            try
            {
                var count = (await _paymentRepository.GetCountByStatusAsync(status)).Value;
                return new ApplicationResponse<int> { IsSuccess = true, Value = count };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting payment count by status: {Status}", status);
                return new ApplicationResponse<int> { IsSuccess = false, ErrorMessage = "An error occurred while retrieving payment count by status" };
            }
        }

        public async Task<ApplicationResponse<decimal>> GetTotalAmountByUserIdAsync(int userId)
        {
            try
            {
                var total = (await _paymentRepository.GetTotalAmountByUserIdAsync(userId)).Value;
                return new ApplicationResponse<decimal> { IsSuccess = true, Value = total };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting total amount by user ID: {UserId}", userId);
                return new ApplicationResponse<decimal> { IsSuccess = false, ErrorMessage = "An error occurred while retrieving total amount" };
            }
        }

        public async Task<ApplicationResponse<decimal>> GetTotalAmountByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            try
            {
                var total = (await _paymentRepository.GetTotalAmountByDateRangeAsync(startDate, endDate)).Value;
                return new ApplicationResponse<decimal> { IsSuccess = true, Value = total };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting total amount by date range");
                return new ApplicationResponse<decimal> { IsSuccess = false, ErrorMessage = "An error occurred while retrieving total amount" };
            }
        }

        public async Task<ApplicationResponse<IEnumerable<PaymentResponse>>> SearchPaymentsAsync(string searchTerm, int pageNumber, int pageSize)
        {
            try
            {
                var payments = (await _paymentRepository.SearchAsync(searchTerm, pageNumber, pageSize)).Value;
                return new ApplicationResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = true,
                    Value = PaymentResponse.MapFromPayment(payments)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error searching payments with term: {SearchTerm}", searchTerm);
                return new ApplicationResponse<IEnumerable<PaymentResponse>> { IsSuccess = false, ErrorMessage = "An error occurred while searching payments" };
            }
        }

        public ApplicationResponse<string> GenerateTransactionIdAsync()
        {
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var randomPart = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
            return new ApplicationResponse<string> { IsSuccess = true, Value = $"PAY-{timestamp}-{randomPart}" };
        }
    }
}
