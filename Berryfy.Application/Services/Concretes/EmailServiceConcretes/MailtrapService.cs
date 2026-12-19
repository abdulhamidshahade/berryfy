using Berryfy.Application.Dtos.EmailDtos.Requests;
using Berryfy.Application.Services.Interfaces.EmailServiceInterfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace Berryfy.Application.Services.Concretes.EmailServiceConcretes
{
    public class MailtrapService : IMailService
    {
        private static readonly HttpClient DefaultHttpClient = new();
        private const string MailtrapSendEndpoint = "https://send.api.mailtrap.io/api/send";
        private readonly HttpClient _httpClient;
        private readonly string _apiToken;
        private readonly string _fromEmail;
        private readonly ILogger<MailtrapService>? _logger;

        public MailtrapService(IConfiguration config, ILogger<MailtrapService>? logger = null)
            : this(config, DefaultHttpClient, logger)
        {
        }

        internal MailtrapService(IConfiguration config, HttpClient httpClient, ILogger<MailtrapService>? logger = null)
        {
            _httpClient = httpClient ?? DefaultHttpClient;
            _apiToken = config["Mailtrap:ApiToken"] ?? string.Empty;
            _fromEmail = config["Mailtrap:From"]
                ?? config["ResendSettings:From"]
                ?? BerryfyEmailTemplates.DefaultSupportEmail;
            _logger = logger;
        }

        private async Task SendViaMailtrapAsync(string toEmail, string subject, string? htmlBody, string? textBody)
        {
            if (string.IsNullOrWhiteSpace(_apiToken))
            {
                throw new InvalidOperationException("Mailtrap:ApiToken is not configured.");
            }

            if (string.IsNullOrWhiteSpace(toEmail))
            {
                throw new ArgumentException("Recipient email address is required.", nameof(toEmail));
            }

            var payload = new Dictionary<string, object>
            {
                ["from"] = new { email = _fromEmail, name = BerryfyEmailTemplates.DefaultBrandName },
                ["to"] = new[] { new { email = toEmail.Trim() } },
                ["subject"] = subject
            };

            if (!string.IsNullOrWhiteSpace(htmlBody))
            {
                payload["html"] = htmlBody;
            }

            if (!string.IsNullOrWhiteSpace(textBody))
            {
                payload["text"] = textBody;
            }

            using var request = new HttpRequestMessage(HttpMethod.Post, MailtrapSendEndpoint);
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiToken);
            request.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            try
            {
                using var response = await _httpClient.SendAsync(request);
                if (!response.IsSuccessStatusCode)
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    throw new InvalidOperationException($"Mailtrap API error ({(int)response.StatusCode}): {errorBody}");
                }

                _logger?.LogInformation("Email sent successfully via Mailtrap to {Recipient}", toEmail);
            }
            catch (Exception ex)
            {
                _logger?.LogError(ex, "Failed to send email via Mailtrap to {Recipient}", toEmail);
                throw;
            }
        }

        public async Task SendEmailAsync(SendEmailRequestDto request)
        {
            var template = BerryfyEmailTemplates.BuildGeneralEmail(
                request.Subject,
                request.Body,
                request.IsBodyHtml,
                request.TextBody,
                _fromEmail);

            await SendViaMailtrapAsync(request.Recipient, template.Subject, template.HtmlBody, template.TextBody);
        }

        public async Task SendEmailConfirmationAsync(string email, string confirmationCode, string userName)
        {
            var template = BerryfyEmailTemplates.BuildEmailConfirmation(confirmationCode, userName, _fromEmail);
            await SendViaMailtrapAsync(email, template.Subject, template.HtmlBody, template.TextBody);
        }

        public async Task SendPasswordResetCodeAsync(string email, string code, string userName)
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetCode(code, userName, _fromEmail);
            await SendViaMailtrapAsync(email, template.Subject, template.HtmlBody, template.TextBody);
        }

        public async Task SendPasswordResetEmailAsync(string email, string resetToken, string resetUrl)
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetLink(email, resetToken, resetUrl, _fromEmail);
            await SendViaMailtrapAsync(email, template.Subject, template.HtmlBody, template.TextBody);
        }
    }
}
