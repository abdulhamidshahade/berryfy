using System.Text;
using Berryfy.Application.Authorization.Attributes;
using Berryfy.Application.Dtos;
using Berryfy.Application.Dtos.PaymentDtos.Requests;
using Berryfy.Application.Dtos.PaymentDtos.Responses;
using Berryfy.Application.Services.Interfaces.PaymentServiceInterfaces;
using Berryfy.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Berryfy.API.Controllers
{
    [Route("api/payments")]
    [ApiController]
    public class PaymentsController : BaseController
    {
        private readonly IPaymentService _paymentService;
        private readonly IStripePaymentService _stripePaymentService;
        private readonly ILogger<PaymentsController> _logger;

        public PaymentsController(
            IPaymentService paymentService,
            IStripePaymentService stripePaymentService,
            ILogger<PaymentsController> logger)
        {
            _paymentService = paymentService;
            _stripePaymentService = stripePaymentService;
            _logger = logger;
        }


        [HttpPost("stripe/payment-intent")]
        [UserAndAbove]
        public async Task<IActionResult> CreateStripePaymentIntent(
            [FromBody] CreateStripePaymentIntentRequest request,
            CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = GetCurrentUserId();
            if (!userId.HasValue) return Unauthorized();

            var sessionId = GetSessionId();
            var result = await _stripePaymentService.CreateOrReusePaymentIntentAsync(
                request,
                userId.Value,
                sessionId,
                cancellationToken);

            if (!result.IsSuccess || result.Value == null)
            {
                return MapStripeFailure<CreateStripePaymentIntentResponse>(result.ErrorMessage);
            }

            return Ok(new ApiResponse<CreateStripePaymentIntentResponse>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = result.SuccessMessage ?? "Stripe payment intent ready",
                Data = result.Value
            });
        }


        [HttpPost("stripe/confirm")]
        [UserAndAbove]
        public async Task<IActionResult> ConfirmStripePayment(
            [FromBody] ConfirmStripePaymentRequest request,
            CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = GetCurrentUserId();
            if (!userId.HasValue) return Unauthorized();

            var isAdmin = User.IsInRole(RoleConstants.Admin) || User.IsInRole(RoleConstants.SuperAdmin);
            var result = await _stripePaymentService.ConfirmPaymentIntentAsync(
                request.PaymentIntentId,
                userId.Value,
                isAdmin,
                cancellationToken);

            if (!result.IsSuccess || result.Value == null)
            {
                return MapStripeFailure<PaymentResponseDto>(result.ErrorMessage);
            }

            return Ok(new ApiResponse<PaymentResponseDto>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = result.Value.Message ?? result.SuccessMessage ?? "Payment status synchronized",
                Data = result.Value
            });
        }


        [HttpPost("stripe/webhook")]
        [AllowAnonymous]
        [DisableRateLimiting]
        public async Task<IActionResult> HandleStripeWebhook(CancellationToken cancellationToken)
        {
            string payload;
            using (var reader = new StreamReader(Request.Body, Encoding.UTF8))
            {
                payload = await reader.ReadToEndAsync(cancellationToken);
            }

            var signatureHeader = Request.Headers["Stripe-Signature"].ToString();
            var result = await _stripePaymentService.HandleWebhookAsync(payload, signatureHeader, cancellationToken);

            if (!result.IsSuccess)
            {
                var error = result.ErrorMessage ?? "Webhook processing failed";
                if (error.StartsWith("INVALID_SIGNATURE:", StringComparison.Ordinal))
                {
                    return BadRequest(new { error = error["INVALID_SIGNATURE:".Length..] });
                }
                if (error.StartsWith("WEBHOOK_NOT_CONFIGURED:", StringComparison.Ordinal))
                {
                    return StatusCode(StatusCodes.Status503ServiceUnavailable,
                        new { error = error["WEBHOOK_NOT_CONFIGURED:".Length..] });
                }

                return StatusCode(StatusCodes.Status500InternalServerError, new { error = "Webhook processing failed" });
            }

            return Ok(new { received = true });
        }

        private IActionResult MapStripeFailure<T>(string? errorMessage)
        {
            var message = errorMessage ?? "Payment request failed";
            if (string.Equals(message, "FORBIDDEN", StringComparison.Ordinal))
            {
                return Forbid();
            }

            if (message.StartsWith("CONFLICT:", StringComparison.Ordinal))
            {
                return Conflict(new ApiResponse<T>
                {
                    IsSuccess = false,
                    StatusCode = 409,
                    StatusMessage = message["CONFLICT:".Length..]
                });
            }

            if (message.StartsWith("NOT_FOUND:", StringComparison.Ordinal) ||
                string.Equals(message, "Order not found.", StringComparison.Ordinal))
            {
                var clean = message.StartsWith("NOT_FOUND:", StringComparison.Ordinal)
                    ? message["NOT_FOUND:".Length..]
                    : message;
                return NotFound(new ApiResponse<T>
                {
                    IsSuccess = false,
                    StatusCode = 404,
                    StatusMessage = clean
                });
            }

            return BadRequest(new ApiResponse<T>
            {
                IsSuccess = false,
                StatusCode = 400,
                StatusMessage = message
            });
        }


        [HttpGet("{id}")]
        [UserAndAbove]
        public async Task<IActionResult> GetPaymentById(int id)
        {
            var result = await _paymentService.GetPaymentByIdAsync(id);
            if (!result.IsSuccess || result.Value == null)
            {
                return NotFound(new ApiResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    StatusCode = 404,
                    StatusMessage = result.ErrorMessage ?? "Payment not found"
                });
            }

            if (!CanAccessUserResource(result.Value.UserId)) return Forbid();
            return Ok(new ApiResponse<PaymentResponse>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("transaction/{transactionId}")]
        [UserAndAbove]
        public async Task<IActionResult> GetPaymentByTransactionId(string transactionId)
        {
            var result = await _paymentService.GetPaymentByTransactionIdAsync(transactionId);
            if (!result.IsSuccess || result.Value == null)
            {
                return NotFound(new ApiResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    StatusCode = 404,
                    StatusMessage = result.ErrorMessage ?? "Payment not found"
                });
            }

            if (!CanAccessUserResource(result.Value.UserId)) return Forbid();
            return Ok(new ApiResponse<PaymentResponse>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("order/{orderId}")]
        [UserAndAbove]
        public async Task<IActionResult> GetPaymentByOrderId(int orderId)
        {
            var result = await _paymentService.GetPaymentByOrderIdAsync(orderId);
            if (!result.IsSuccess || result.Value == null)
            {
                return NotFound(new ApiResponse<PaymentResponse>
                {
                    IsSuccess = false,
                    StatusCode = 404,
                    StatusMessage = result.ErrorMessage ?? "Payment not found"
                });
            }

            if (!CanAccessUserResource(result.Value.UserId)) return Forbid();
            return Ok(new ApiResponse<PaymentResponse>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet]
        [AdminAndAbove]
        public async Task<IActionResult> GetAllPayments()
        {
            var result = await _paymentService.GetAllPaymentsAsync();
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("user/{userId}")]
        [UserAndAbove]
        public async Task<IActionResult> GetPaymentsByUserId(int userId)
        {
            if (!CanAccessUserResource(userId))
            {
                return Forbid();
            }

            var result = await _paymentService.GetPaymentsByUserIdAsync(userId);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve user payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "User payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("my-payments")]
        [UserAndAbove]
        public async Task<IActionResult> GetMyPayments(int page = 1, int pageSize = 10)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 401,
                    StatusMessage = "User not authenticated"
                });
            }

            var result = await _paymentService.GetPaginatedPaymentsByUserIdAsync(userId.Value, page, pageSize);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("status/{status}")]
        [AdminAndAbove]
        public async Task<IActionResult> GetPaymentsByStatus(PaymentStatus status)
        {
            var result = await _paymentService.GetPaymentsByStatusAsync(status);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("date-range")]
        [AdminAndAbove]
        public async Task<IActionResult> GetPaymentsByDateRange(DateTime startDate, DateTime endDate)
        {
            var result = await _paymentService.GetPaymentsByDateRangeAsync(startDate, endDate);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("paginated")]
        [AdminAndAbove]
        public async Task<IActionResult> GetPaginatedPayments(int page = 1, int pageSize = 50)
        {
            var result = await _paymentService.GetPaginatedPaymentsAsync(page, pageSize);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpPut("{id}/status")]
        [AdminAndAbove]
        public async Task<IActionResult> UpdatePaymentStatus(int id, [FromBody] UpdatePaymentStatus updateDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _paymentService.UpdatePaymentStatusAsync(id, updateDto.Status, updateDto.Notes);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<PaymentResponseDto>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to update payment status"
                });
            }

            return Ok(new ApiResponse<PaymentResponseDto>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment status updated successfully",
                Data = result.Value
            });
        }


        [HttpPost("{id}/refund")]
        [AdminAndAbove]
        public async Task<IActionResult> RefundPayment(int id, [FromBody] RefundPayment refundDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _paymentService.RefundPaymentAsync(id, refundDto.RefundAmount, refundDto.Reason);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<PaymentResponseDto>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to refund payment"
                });
            }

            return Ok(new ApiResponse<PaymentResponseDto>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment refunded successfully",
                Data = result.Value
            });
        }


        [HttpDelete("{id}")]
        [AdminAndAbove]
        public async Task<IActionResult> DeletePayment(int id)
        {
            var result = await _paymentService.DeletePaymentAsync(id);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<bool>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to delete payment",
                    Data = false
                });
            }

            return Ok(new ApiResponse<bool>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payment deleted successfully",
                Data = result.Value
            });
        }


        [HttpGet("stats/count")]
        [AdminAndAbove]
        public async Task<IActionResult> GetTotalPaymentCount()
        {
            var result = await _paymentService.GetTotalPaymentCountAsync();
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<int>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve payment count"
                });
            }

            return Ok(new ApiResponse<int>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Total payment count retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("stats/amount/total")]
        [AdminAndAbove]
        public async Task<IActionResult> GetTotalAmountByDateRange(DateTime startDate, DateTime endDate)
        {
            var result = await _paymentService.GetTotalAmountByDateRangeAsync(startDate, endDate);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<decimal>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to retrieve total amount"
                });
            }

            return Ok(new ApiResponse<decimal>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Total payment amount retrieved successfully",
                Data = result.Value
            });
        }


        [HttpGet("search")]
        [AdminAndAbove]
        public async Task<IActionResult> SearchPayments(string searchTerm, int page = 1, int pageSize = 50)
        {
            var result = await _paymentService.SearchPaymentsAsync(searchTerm, page, pageSize);
            if (!result.IsSuccess)
            {
                return BadRequest(new ApiResponse<IEnumerable<PaymentResponse>>
                {
                    IsSuccess = false,
                    StatusCode = 400,
                    StatusMessage = result.ErrorMessage ?? "Failed to search payments"
                });
            }

            return Ok(new ApiResponse<IEnumerable<PaymentResponse>>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = "Payments retrieved successfully",
                Data = result.Value
            });
        }


        [HttpPost("{transactionId}/verify")]
        [AdminAndAbove]
        public async Task<IActionResult> VerifyPaymentWithProvider(string transactionId, CancellationToken cancellationToken)
        {
            var result = await _stripePaymentService.ReconcilePaymentByTransactionIdAsync(transactionId, cancellationToken);
            if (!result.IsSuccess || result.Value == null)
            {
                return MapStripeFailure<PaymentResponseDto>(result.ErrorMessage);
            }

            return Ok(new ApiResponse<PaymentResponseDto>
            {
                IsSuccess = true,
                StatusCode = 200,
                StatusMessage = result.Value.Message ?? "Payment verified successfully",
                Data = result.Value
            });
        }
    }
}
