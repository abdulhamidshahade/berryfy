using Berryfy.Application.Config;
using Berryfy.Application.Dtos.EmailDtos.Requests;
using Berryfy.Application.Services.Interfaces.EmailServiceInterfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Resend;

namespace Berryfy.Application.Services.Concretes.EmailServiceConcretes
{
    public class ResendMailService : IMailService
    {
        private readonly IResend _resend;
        private readonly ResendSettings _settings;
        private readonly ILogger<ResendMailService> _logger;

        public ResendMailService(
            IResend resend,
            IOptions<ResendSettings> settings,
            ILogger<ResendMailService> logger)
        {
            _resend = resend;
            _settings = settings.Value;
            _logger = logger;
        }

        public async Task SendEmailAsync(SendEmailRequestDto request)
        {
            try
            {
                var template = BerryfyEmailTemplates.BuildGeneralEmail(
                    request.Subject,
                    request.Body,
                    request.IsBodyHtml,
                    request.TextBody,
                    _settings.From);

                var fromAddress = string.IsNullOrWhiteSpace(_settings.From)
                    ? BerryfyEmailTemplates.DefaultSupportEmail
                    : _settings.From;

                var message = new EmailMessage
                {
                    From = fromAddress,
                    Subject = template.Subject,
                    HtmlBody = template.HtmlBody,
                    TextBody = string.IsNullOrWhiteSpace(template.TextBody) ? null : template.TextBody
                };
                message.To.Add(request.Recipient);

                await _resend.EmailSendAsync(message);

                _logger.LogInformation("Email sent successfully via Resend to {Recipient}", request.Recipient);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email via Resend to {Recipient}", request.Recipient);
                throw;
            }
        }

        public async Task SendPasswordResetEmailAsync(string email, string resetToken, string resetUrl)
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetLink(email, resetToken, resetUrl, _settings.From);
            await SendTemplateAsync(email, template);
        }

        public async Task SendPasswordResetCodeAsync(string email, string code, string userName)
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetCode(code, userName, _settings.From);
            await SendTemplateAsync(email, template);
        }

        public async Task SendEmailConfirmationAsync(string email, string confirmationCode, string userName)
        {
            var template = BerryfyEmailTemplates.BuildEmailConfirmation(confirmationCode, userName, _settings.From);
            await SendTemplateAsync(email, template);
        }

        private Task SendTemplateAsync(string recipient, EmailTemplateContent template)
        {
            return SendEmailAsync(new SendEmailRequestDto
            {
                Recipient = recipient,
                Subject = template.Subject,
                Body = template.HtmlBody,
                TextBody = template.TextBody,
                IsBodyHtml = true
            });
        }
    }
}
