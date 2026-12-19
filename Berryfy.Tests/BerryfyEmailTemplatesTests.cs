using System.Net;
using System.Text;
using System.Text.Json;
using Berryfy.Application.Dtos.EmailDtos.Requests;
using Berryfy.Application.Services.Concretes.EmailServiceConcretes;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace Berryfy.Tests
{
    public class BerryfyEmailTemplatesTests
    {
        [Fact]
        public void BuildEmailConfirmation_RendersTableBasedBrandedTemplate_WithoutFlexboxAndWithEscaping()
        {
            var template = BerryfyEmailTemplates.BuildEmailConfirmation(
                confirmationCode: "452422",
                userName: "Alice <script>alert(1)</script>");

            Assert.Equal("Your Berryfy verification code", template.Subject);
            Assert.Contains("452422", template.HtmlBody);
            Assert.Contains("452422", template.TextBody);
            Assert.Contains("EMAIL VERIFICATION", template.HtmlBody);
            Assert.Contains("role=\"presentation\"", template.HtmlBody);
            Assert.Contains("#667eea", template.HtmlBody);
            Assert.Contains("#764ba2", template.HtmlBody);
            Assert.DoesNotContain("display: flex", template.HtmlBody, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("<script>", template.HtmlBody, StringComparison.OrdinalIgnoreCase);
            Assert.Contains("Alice &lt;script&gt;alert(1)&lt;/script&gt;", template.HtmlBody);
            Assert.Contains("support@berryfy.org", template.HtmlBody);
            Assert.Contains($"&copy; {DateTime.UtcNow.Year} Berryfy", template.HtmlBody);
        }

        [Fact]
        public void BuildPasswordResetCode_IncludesCodePreheaderAndPlainTextFallback()
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetCode(
                code: "908172",
                userName: "Hamit",
                supportEmail: "Berryfy <help@berryfy.org>");

            Assert.Equal("Your Berryfy password reset code", template.Subject);
            Assert.Contains("908172", template.HtmlBody);
            Assert.Contains("908172", template.TextBody);
            Assert.Contains("ACCOUNT SECURITY", template.HtmlBody);
            Assert.Contains("Hello Hamit,", template.HtmlBody);
            Assert.Contains("mailto:help@berryfy.org", template.HtmlBody);
            Assert.DoesNotContain("mailto:Berryfy", template.HtmlBody);
            Assert.DoesNotContain("display: flex", template.HtmlBody, StringComparison.OrdinalIgnoreCase);
        }

        [Fact]
        public void BuildPasswordResetLink_ProperlyEncodesEmailAndToken_AndHandlesExistingQueryString()
        {
            var template = BerryfyEmailTemplates.BuildPasswordResetLink(
                email: "user+test@berryfy.org",
                resetToken: "abc+123/==",
                resetUrl: "https://demo.berryfy.org/auth/reset-password?source=web");

            var expectedUrl = "https://demo.berryfy.org/auth/reset-password?source=web&email=user%2Btest%40berryfy.org&token=abc%2B123%2F%3D%3D";
            var expectedHtmlUrl = WebUtility.HtmlEncode(expectedUrl);

            Assert.Equal("Reset your Berryfy password", template.Subject);
            Assert.Contains(expectedHtmlUrl, template.HtmlBody);
            Assert.Contains(expectedUrl, template.TextBody);
            Assert.Contains("v:roundrect", template.HtmlBody);
        }

        [Fact]
        public void BuildGeneralEmail_WrapsPlainTextSafelyInBrandedLayout_AndKeepsOriginalTextBody()
        {
            var template = BerryfyEmailTemplates.BuildGeneralEmail(
                subject: "Order #42 Shipped",
                body: "Hi <team>,\n\nYour package is on the way!\nLine 2.",
                isBodyHtml: false);

            Assert.Equal("Order #42 Shipped", template.Subject);
            Assert.Contains("BERRYFY NOTIFICATION", template.HtmlBody);
            Assert.Contains("Hi &lt;team&gt;,", template.HtmlBody);
            Assert.Contains("Your package is on the way!<br />Line 2.", template.HtmlBody);
            Assert.Equal("Hi <team>,\n\nYour package is on the way!\nLine 2.", template.TextBody);
        }

        [Fact]
        public void BuildGeneralEmail_PreservesFullHtmlDocuments_AndGeneratesPlainTextFallback()
        {
            const string fullDoc = "<!DOCTYPE html><html><body><h1>Hello</h1><p>Custom email</p></body></html>";

            var template = BerryfyEmailTemplates.BuildGeneralEmail(
                subject: "Custom",
                body: fullDoc,
                isBodyHtml: true);

            Assert.Equal(fullDoc, template.HtmlBody);
            Assert.Contains("Hello", template.TextBody);
            Assert.Contains("Custom email", template.TextBody);
        }

        [Fact]
        public async Task MailtrapService_SendsBothHtmlAndTextPayloads_ForAllEmailTypes()
        {
            var handler = new RecordingHttpMessageHandler();
            var httpClient = new HttpClient(handler);
            var config = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Mailtrap:ApiToken"] = "test-token",
                    ["Mailtrap:From"] = "support@berryfy.org"
                })
                .Build();

            var service = new MailtrapService(config, httpClient, NullLogger<MailtrapService>.Instance);

            await service.SendEmailConfirmationAsync("user@example.com", "452422", "testtt");
            await service.SendPasswordResetCodeAsync("user@example.com", "778899", "testtt");
            await service.SendPasswordResetEmailAsync("user@example.com", "tok+1", "https://demo.berryfy.org/auth/reset");
            await service.SendEmailAsync(new SendEmailRequestDto
            {
                Recipient = "user@example.com",
                Subject = "Store Alert",
                Body = "Your store is live.",
                IsBodyHtml = false
            });

            Assert.Equal(4, handler.Payloads.Count);

            foreach (var payloadJson in handler.Payloads)
            {
                using var doc = JsonDocument.Parse(payloadJson);
                var root = doc.RootElement;
                Assert.True(root.TryGetProperty("html", out var htmlProp));
                Assert.True(root.TryGetProperty("text", out var textProp));
                Assert.Contains("<!DOCTYPE html>", htmlProp.GetString());
                Assert.Contains("berryfy", htmlProp.GetString());
                Assert.False(string.IsNullOrWhiteSpace(textProp.GetString()));
            }
        }

        private sealed class RecordingHttpMessageHandler : HttpMessageHandler
        {
            public List<string> Payloads { get; } = new();

            protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            {
                var body = request.Content is null
                    ? string.Empty
                    : await request.Content.ReadAsStringAsync(cancellationToken);
                Payloads.Add(body);

                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent("{\"success\":true}", Encoding.UTF8, "application/json")
                };
            }
        }
    }
}
