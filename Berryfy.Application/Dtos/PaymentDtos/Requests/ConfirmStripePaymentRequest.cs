using System.ComponentModel.DataAnnotations;

namespace Berryfy.Application.Dtos.PaymentDtos.Requests
{
    public class ConfirmStripePaymentRequest
    {
        [Required]
        [MaxLength(255)]
        public string PaymentIntentId { get; set; } = string.Empty;
    }
}
