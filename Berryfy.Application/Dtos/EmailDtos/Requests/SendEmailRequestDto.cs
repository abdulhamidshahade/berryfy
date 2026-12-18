namespace Berryfy.Application.Dtos.EmailDtos.Requests
{
    public class SendEmailRequestDto
    {
        public string Recipient { get; set; } = string.Empty;
        public string Subject { get; set; } = string.Empty;
        public string Body { get; set; } = string.Empty;
        public bool IsBodyHtml { get; set; }
        public string? TextBody { get; set; }
    }
}
