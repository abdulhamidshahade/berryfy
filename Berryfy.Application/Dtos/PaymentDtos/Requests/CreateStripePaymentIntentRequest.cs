using System.ComponentModel.DataAnnotations;

namespace Berryfy.Application.Dtos.PaymentDtos.Requests
{
    public class CreateStripePaymentIntentRequest
    {
        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "A valid order ID is required.")]
        public int OrderId { get; set; }

        [MaxLength(200)]
        public string? PayerName { get; set; }

        [EmailAddress]
        [MaxLength(256)]
        public string? PayerEmail { get; set; }

        [MaxLength(250)]
        public string? BillingAddress1 { get; set; }

        [MaxLength(250)]
        public string? BillingAddress2 { get; set; }

        [MaxLength(120)]
        public string? BillingCity { get; set; }

        [MaxLength(120)]
        public string? BillingState { get; set; }

        [MaxLength(40)]
        public string? BillingPostalCode { get; set; }

        [MaxLength(10)]
        public string? BillingCountry { get; set; }
    }
}
