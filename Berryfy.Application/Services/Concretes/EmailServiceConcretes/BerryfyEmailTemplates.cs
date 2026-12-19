using System.Net;
using System.Text;
using System.Text.RegularExpressions;

namespace Berryfy.Application.Services.Concretes.EmailServiceConcretes
{
    public sealed record EmailTemplateContent(string Subject, string HtmlBody, string TextBody);

    public static partial class BerryfyEmailTemplates
    {
        public const string DefaultBrandName = "Berryfy";
        public const string DefaultSupportEmail = "support@berryfy.org";

        private const string BrandPrimary = "#667eea";
        private const string BrandPrimaryDark = "#5a67d8";
        private const string BrandPrimaryEnd = "#764ba2";
        private const string BrandDeep = "#1e1b4b";
        private const string SurfaceCanvas = "#f1f5f9";
        private const string SurfaceCard = "#ffffff";
        private const string SurfaceSubtle = "#f8fafc";
        private const string SurfaceTint = "#f5f7ff";
        private const string BorderDefault = "#e2e8f0";
        private const string BorderTint = "#c7d2fe";
        private const string TextPrimary = "#0f172a";
        private const string TextBodyColor = "#334155";
        private const string TextMuted = "#64748b";

        public static EmailTemplateContent BuildEmailConfirmation(
            string confirmationCode,
            string? userName,
            string? supportEmail = null)
        {
            var resolvedSupport = ResolveSupportEmail(supportEmail);
            var safeCode = (confirmationCode ?? string.Empty).Trim();
            var encodedCode = HtmlEncode(safeCode);
            var greetingName = NormalizeDisplayName(userName);
            var encodedGreeting = greetingName is null ? "Hello," : $"Hello {HtmlEncode(greetingName)},";
            var plainGreeting = greetingName is null ? "Hello," : $"Hello {greetingName},";
            var year = DateTime.UtcNow.Year;

            const string subject = "Your Berryfy verification code";
            var preheader = $"Your Berryfy verification code is {safeCode}. This code expires in 15 minutes.";

            var bodyContent = $@"
                <p style=""margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">{encodedGreeting}</p>
                <p style=""margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">
                    Welcome to <strong>{DefaultBrandName}</strong>. Enter the 6-digit verification code below to confirm your email address and activate your account.
                </p>

                {BuildOtpBlock("VERIFICATION CODE", encodedCode, "Expires in 15 minutes")}

                {BuildNoticeBox(
                    "Security tips",
                    new[]
                    {
                        "This code is valid for <strong>15 minutes</strong> and can only be used once.",
                        "Never share this verification code with anyone — Berryfy support will never ask for it.",
                        "If you did not create a Berryfy account, you can safely ignore this email."
                    },
                    isWarning: false)}

                <p style=""margin: 24px 0 0 0; font-size: 14px; line-height: 1.6; color: {TextMuted};"">
                    Welcome aboard,<br />
                    <strong style=""color: {TextPrimary};"">The {DefaultBrandName} Team</strong>
                </p>";

            var htmlBody = RenderLayout(
                title: subject,
                preheader: preheader,
                eyebrow: "EMAIL VERIFICATION",
                heading: "Verify your email address",
                bodyHtml: bodyContent,
                footerReason: "You received this email because an account was created with this email address on Berryfy.",
                supportEmail: resolvedSupport,
                year: year);

            var textBody = $"""
                {DefaultBrandName} — Verify your email address

                {plainGreeting}

                Welcome to {DefaultBrandName}. Enter the 6-digit verification code below to confirm your email address and activate your account:

                Verification code: {safeCode}
                (Expires in 15 minutes)

                Security tips:
                - This code is valid for 15 minutes and can only be used once.
                - Never share this verification code with anyone.
                - If you did not create a Berryfy account, you can safely ignore this email.

                Welcome aboard,
                The {DefaultBrandName} Team

                Need help? Contact {resolvedSupport}
                © {year} {DefaultBrandName}. All rights reserved.
                """;

            return new EmailTemplateContent(subject, htmlBody, textBody);
        }

        public static EmailTemplateContent BuildPasswordResetCode(
            string code,
            string? userName,
            string? supportEmail = null)
        {
            var resolvedSupport = ResolveSupportEmail(supportEmail);
            var safeCode = (code ?? string.Empty).Trim();
            var encodedCode = HtmlEncode(safeCode);
            var greetingName = NormalizeDisplayName(userName);
            var encodedGreeting = greetingName is null ? "Hello," : $"Hello {HtmlEncode(greetingName)},";
            var plainGreeting = greetingName is null ? "Hello," : $"Hello {greetingName},";
            var year = DateTime.UtcNow.Year;

            const string subject = "Your Berryfy password reset code";
            var preheader = $"Your Berryfy password reset code is {safeCode}. Valid for 15 minutes.";

            var bodyContent = $@"
                <p style=""margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">{encodedGreeting}</p>
                <p style=""margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">
                    We received a request to reset the password for your <strong>{DefaultBrandName}</strong> account. Enter the 6-digit code below on the password reset page to continue.
                </p>

                {BuildOtpBlock("PASSWORD RESET CODE", encodedCode, "Expires in 15 minutes")}

                {BuildNoticeBox(
                    "Didn't request a password reset?",
                    new[]
                    {
                        "This code expires in <strong>15 minutes</strong>.",
                        "Never share this code with anyone, even if they claim to be from Berryfy.",
                        "If you did not request a password reset, you can safely ignore this email — your password will remain unchanged."
                    },
                    isWarning: true)}

                <p style=""margin: 24px 0 0 0; font-size: 14px; line-height: 1.6; color: {TextMuted};"">
                    Best regards,<br />
                    <strong style=""color: {TextPrimary};"">The {DefaultBrandName} Team</strong>
                </p>";

            var htmlBody = RenderLayout(
                title: subject,
                preheader: preheader,
                eyebrow: "ACCOUNT SECURITY",
                heading: "Reset your password",
                bodyHtml: bodyContent,
                footerReason: "You received this email because a password reset was requested for your Berryfy account.",
                supportEmail: resolvedSupport,
                year: year);

            var textBody = $"""
                {DefaultBrandName} — Reset your password

                {plainGreeting}

                We received a request to reset the password for your {DefaultBrandName} account. Enter the 6-digit code below on the password reset page to continue:

                Password reset code: {safeCode}
                (Expires in 15 minutes)

                Security notice:
                - This code expires in 15 minutes.
                - Never share this code with anyone.
                - If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.

                Best regards,
                The {DefaultBrandName} Team

                Need help? Contact {resolvedSupport}
                © {year} {DefaultBrandName}. All rights reserved.
                """;

            return new EmailTemplateContent(subject, htmlBody, textBody);
        }

        public static EmailTemplateContent BuildPasswordResetLink(
            string email,
            string resetToken,
            string resetUrl,
            string? supportEmail = null)
        {
            var resolvedSupport = ResolveSupportEmail(supportEmail);
            var encodedToken = Uri.EscapeDataString(resetToken ?? string.Empty);
            var encodedEmail = Uri.EscapeDataString(email ?? string.Empty);
            var separator = (resetUrl ?? string.Empty).Contains('?') ? "&" : "?";
            var resetLink = $"{resetUrl}{separator}email={encodedEmail}&token={encodedToken}";
            var htmlSafeLink = HtmlEncode(resetLink);
            var year = DateTime.UtcNow.Year;

            const string subject = "Reset your Berryfy password";
            const string preheader = "Use this secure link to reset your Berryfy account password.";

            var bodyContent = $@"
                <p style=""margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">Hello,</p>
                <p style=""margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">
                    We received a request to reset the password for your <strong>{DefaultBrandName}</strong> account. Click the button below to choose a new password.
                </p>

                {BuildPrimaryButton("Reset Password", htmlSafeLink)}

                <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 0 0 24px 0;"">
                    <tr>
                        <td style=""padding: 14px 16px; background-color: {SurfaceSubtle}; border: 1px solid {BorderDefault}; border-radius: 10px;"">
                            <p style=""margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: {TextMuted};"">
                                Button not working? Copy and paste this link into your browser:
                            </p>
                            <p style=""margin: 0; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 12px; line-height: 1.5; word-break: break-all; color: {BrandPrimaryDark};"">
                                <a href=""{htmlSafeLink}"" target=""_blank"" style=""color: {BrandPrimaryDark}; text-decoration: underline;"">{htmlSafeLink}</a>
                            </p>
                        </td>
                    </tr>
                </table>

                {BuildNoticeBox(
                    "Security notice",
                    new[]
                    {
                        "This password reset link expires in <strong>24 hours</strong> for your security.",
                        "Never share this link with anyone.",
                        "If you did not request a password reset, you can safely ignore this email or contact our support team."
                    },
                    isWarning: true)}

                <p style=""margin: 24px 0 0 0; font-size: 14px; line-height: 1.6; color: {TextMuted};"">
                    Best regards,<br />
                    <strong style=""color: {TextPrimary};"">The {DefaultBrandName} Team</strong>
                </p>";

            var htmlBody = RenderLayout(
                title: subject,
                preheader: preheader,
                eyebrow: "ACCOUNT SECURITY",
                heading: "Reset your password",
                bodyHtml: bodyContent,
                footerReason: "You received this email because a password reset link was requested for your Berryfy account.",
                supportEmail: resolvedSupport,
                year: year);

            var textBody = $"""
                {DefaultBrandName} — Reset your password

                Hello,

                We received a request to reset the password for your {DefaultBrandName} account. Open the link below to choose a new password:

                {resetLink}

                Security notice:
                - This password reset link expires in 24 hours.
                - Never share this link with anyone.
                - If you did not request a password reset, you can safely ignore this email or contact {resolvedSupport}.

                Best regards,
                The {DefaultBrandName} Team

                Need help? Contact {resolvedSupport}
                © {year} {DefaultBrandName}. All rights reserved.
                """;

            return new EmailTemplateContent(subject, htmlBody, textBody);
        }

        public static EmailTemplateContent BuildGeneralEmail(
            string subject,
            string body,
            bool isBodyHtml,
            string? explicitTextBody = null,
            string? supportEmail = null)
        {
            var resolvedSubject = string.IsNullOrWhiteSpace(subject) ? DefaultBrandName : subject.Trim();
            var rawBody = body ?? string.Empty;
            var resolvedSupport = ResolveSupportEmail(supportEmail);

            if (isBodyHtml && IsFullHtmlDocument(rawBody))
            {
                var fallbackText = string.IsNullOrWhiteSpace(explicitTextBody)
                    ? StripHtmlToPlainText(rawBody)
                    : explicitTextBody;
                return new EmailTemplateContent(resolvedSubject, rawBody, fallbackText);
            }

            var year = DateTime.UtcNow.Year;
            var bodyHtml = isBodyHtml
                ? rawBody
                : FormatPlainTextAsHtml(rawBody);

            var plainText = !string.IsNullOrWhiteSpace(explicitTextBody)
                ? explicitTextBody
                : isBodyHtml
                    ? StripHtmlToPlainText(rawBody)
                    : rawBody;

            var preheader = BuildPreheaderFromText(plainText, resolvedSubject);

            var wrappedBody = $@"
                <div style=""font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">
                    {bodyHtml}
                </div>
                <p style=""margin: 24px 0 0 0; font-size: 14px; line-height: 1.6; color: {TextMuted};"">
                    Best regards,<br />
                    <strong style=""color: {TextPrimary};"">The {DefaultBrandName} Team</strong>
                </p>";

            var htmlBody = RenderLayout(
                title: resolvedSubject,
                preheader: preheader,
                eyebrow: "BERRYFY NOTIFICATION",
                heading: HtmlEncode(resolvedSubject),
                bodyHtml: wrappedBody,
                footerReason: "You received this email from Berryfy.",
                supportEmail: resolvedSupport,
                year: year);

            return new EmailTemplateContent(resolvedSubject, htmlBody, plainText);
        }

        private static string BuildOtpBlock(string label, string encodedCode, string expiryText)
        {
            return $@"
                <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 0 0 24px 0;"">
                    <tr>
                        <td align=""center"" bgcolor=""{SurfaceTint}"" style=""background-color: {SurfaceTint}; border: 1px solid {BorderTint}; border-radius: 12px; padding: 24px 16px;"">
                            <p style=""margin: 0 0 10px 0; font-size: 11px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: {BrandPrimaryDark};"">
                                {HtmlEncode(label)}
                            </p>
                            <p style=""margin: 0 0 10px 0; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 34px; font-weight: 700; letter-spacing: 10px; padding-left: 10px; line-height: 1.2; color: {BrandDeep};"">
                                {encodedCode}
                            </p>
                            <p style=""margin: 0; font-size: 13px; line-height: 1.4; color: {TextMuted};"">
                                {HtmlEncode(expiryText)}
                            </p>
                        </td>
                    </tr>
                </table>";
        }

        private static string BuildPrimaryButton(string label, string htmlSafeHref)
        {
            var encodedLabel = HtmlEncode(label);
            return $@"
                <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 0 0 24px 0;"">
                    <tr>
                        <td align=""center"">
                            <!--[if mso]>
                            <v:roundrect xmlns:v=""urn:schemas-microsoft-com:vml"" xmlns:w=""urn:schemas-microsoft-com:office:word"" href=""{htmlSafeHref}"" style=""height:46px;v-text-anchor:middle;width:220px;"" arcsize=""22%"" stroke=""f"" fillcolor=""{BrandPrimaryDark}"">
                                <w:anchorlock/>
                                <center style=""color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;"">{encodedLabel}</center>
                            </v:roundrect>
                            <![endif]-->
                            <!--[if !mso]><!-->
                            <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"">
                                <tr>
                                    <td align=""center"" bgcolor=""{BrandPrimaryDark}"" style=""background-color: {BrandPrimaryDark}; background-image: linear-gradient(135deg, {BrandPrimary} 0%, {BrandPrimaryEnd} 100%); border-radius: 10px;"">
                                        <a href=""{htmlSafeHref}"" target=""_blank"" style=""display: inline-block; padding: 14px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 10px;"">
                                            {encodedLabel}
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            <!--<![endif]-->
                        </td>
                    </tr>
                </table>";
        }

        private static string BuildNoticeBox(string heading, IEnumerable<string> itemsHtml, bool isWarning)
        {
            var bgColor = isWarning ? "#fffbeb" : SurfaceSubtle;
            var borderColor = isWarning ? "#fde68a" : BorderDefault;
            var accentColor = isWarning ? "#d97706" : BrandPrimary;
            var headingColor = isWarning ? "#92400e" : TextPrimary;
            var itemColor = isWarning ? "#78350f" : TextMuted;

            var rows = new StringBuilder();
            foreach (var item in itemsHtml)
            {
                rows.Append($@"
                    <tr>
                        <td valign=""top"" width=""14"" style=""padding: 3px 6px 3px 0; font-size: 13px; line-height: 1.5; color: {accentColor}; font-weight: 700;"">&bull;</td>
                        <td valign=""top"" style=""padding: 3px 0; font-size: 13px; line-height: 1.55; color: {itemColor};"">{item}</td>
                    </tr>");
            }

            return $@"
                <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 0;"">
                    <tr>
                        <td bgcolor=""{bgColor}"" style=""background-color: {bgColor}; border: 1px solid {borderColor}; border-left: 3px solid {accentColor}; border-radius: 8px; padding: 16px 18px;"">
                            <p style=""margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: {headingColor};"">
                                {HtmlEncode(heading)}
                            </p>
                            <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"">
                                {rows}
                            </table>
                        </td>
                    </tr>
                </table>";
        }

        private static string RenderLayout(
            string title,
            string preheader,
            string eyebrow,
            string heading,
            string bodyHtml,
            string footerReason,
            string supportEmail,
            int year)
        {
            var encodedTitle = HtmlEncode(title);
            var encodedPreheader = HtmlEncode(preheader);
            var encodedSupport = HtmlEncode(supportEmail);

            return $@"<!DOCTYPE html>
<html lang=""en"" xmlns=""http://www.w3.org/1999/xhtml"" xmlns:v=""urn:schemas-microsoft-com:vml"" xmlns:o=""urn:schemas-microsoft-com:office:office"">
<head>
    <meta charset=""utf-8"" />
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"" />
    <meta http-equiv=""X-UA-Compatible"" content=""IE=edge"" />
    <meta name=""x-apple-disable-message-reformatting"" />
    <meta name=""color-scheme"" content=""light"" />
    <meta name=""supported-color-schemes"" content=""light"" />
    <title>{encodedTitle}</title>
    <!--[if gte mso 9]>
    <xml>
        <o:OfficeDocumentSettings>
            <o:AllowPNG/>
            <o:PixelsPerInch>96</o:PixelsPerInch>
        </o:OfficeDocumentSettings>
    </xml>
    <![endif]-->
    <style type=""text/css"">
        html, body {{
            margin: 0 !important;
            padding: 0 !important;
            height: 100% !important;
            width: 100% !important;
            background-color: {SurfaceCanvas};
        }}
        * {{
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
        }}
        table, td {{
            mso-table-lspace: 0pt !important;
            mso-table-rspace: 0pt !important;
            border-collapse: collapse !important;
        }}
        a[x-apple-data-detectors] {{
            color: inherit !important;
            text-decoration: none !important;
            font-size: inherit !important;
            font-family: inherit !important;
            font-weight: inherit !important;
            line-height: inherit !important;
        }}
        @media only screen and (max-width: 600px) {{
            .email-outer {{
                padding: 20px 12px !important;
            }}
            .email-header {{
                padding: 22px 24px !important;
            }}
            .email-body {{
                padding: 28px 24px 24px 24px !important;
            }}
            .email-footer {{
                padding: 18px 24px !important;
            }}
        }}
    </style>
</head>
<body width=""100%"" bgcolor=""{SurfaceCanvas}"" style=""margin: 0; padding: 0; background-color: {SurfaceCanvas}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;"">
    <div style=""display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all;"">
        {encodedPreheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
    </div>

    <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" bgcolor=""{SurfaceCanvas}"" style=""background-color: {SurfaceCanvas}; width: 100%;"">
        <tr>
            <td align=""center"" class=""email-outer"" style=""padding: 36px 16px;"">
                <!--[if mso]>
                <table role=""presentation"" align=""center"" border=""0"" cellspacing=""0"" cellpadding=""0"" width=""560"">
                <tr>
                <td align=""center"" valign=""top"" width=""560"">
                <![endif]-->
                <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""max-width: 560px; width: 100%; margin: 0 auto;"">
                    <tr>
                        <td bgcolor=""{SurfaceCard}"" style=""background-color: {SurfaceCard}; border: 1px solid {BorderDefault}; border-radius: 16px; overflow: hidden;"">
                            <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"">
                                <!-- Brand Header -->
                                <tr>
                                    <td class=""email-header"" bgcolor=""{BrandPrimaryDark}"" style=""background-color: {BrandPrimaryDark}; background-image: linear-gradient(135deg, {BrandPrimary} 0%, {BrandPrimaryEnd} 100%); padding: 26px 36px;"">
                                        <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"">
                                            <tr>
                                                <td align=""center"" valign=""middle"" width=""34"" height=""34"" bgcolor=""#ffffff"" style=""width: 34px; height: 34px; background-color: #ffffff; border-radius: 9px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 18px; font-weight: 800; color: {BrandPrimaryDark}; line-height: 34px; text-align: center;"">
                                                    b
                                                </td>
                                                <td valign=""middle"" style=""padding-left: 11px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 21px; font-weight: 800; letter-spacing: -0.4px; color: #ffffff;"">
                                                    berryfy
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>

                                <!-- Main Body -->
                                <tr>
                                    <td class=""email-body"" style=""padding: 36px 36px 30px 36px;"">
                                        <p style=""margin: 0 0 8px 0; font-size: 11px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: {BrandPrimaryDark};"">
                                            {HtmlEncode(eyebrow)}
                                        </p>
                                        <h1 style=""margin: 0 0 20px 0; font-size: 24px; line-height: 1.25; font-weight: 700; letter-spacing: -0.3px; color: {TextPrimary};"">
                                            {heading}
                                        </h1>
                                        {bodyHtml}
                                    </td>
                                </tr>

                                <!-- Card Footer -->
                                <tr>
                                    <td class=""email-footer"" bgcolor=""{SurfaceSubtle}"" style=""background-color: {SurfaceSubtle}; border-top: 1px solid {BorderDefault}; padding: 20px 36px;"">
                                        <p style=""margin: 0 0 6px 0; font-size: 12px; line-height: 1.5; color: {TextMuted};"">
                                            Need help? Contact us at <a href=""mailto:{encodedSupport}"" style=""color: {BrandPrimaryDark}; text-decoration: none; font-weight: 600;"">{encodedSupport}</a>
                                        </p>
                                        <p style=""margin: 0 0 6px 0; font-size: 12px; line-height: 1.5; color: {TextMuted};"">
                                            {HtmlEncode(footerReason)}
                                        </p>
                                        <p style=""margin: 0; font-size: 12px; line-height: 1.5; color: #94a3b8;"">
                                            &copy; {year} {DefaultBrandName}. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
                <!--[if mso]>
                </td>
                </tr>
                </table>
                <![endif]-->
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        private static string FormatPlainTextAsHtml(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return string.Empty;
            }

            var normalized = text.Replace("\r\n", "\n").Trim();
            var paragraphs = normalized.Split("\n\n", StringSplitOptions.RemoveEmptyEntries);
            var sb = new StringBuilder();

            for (var i = 0; i < paragraphs.Length; i++)
            {
                var marginBottom = i == paragraphs.Length - 1 ? "0" : "16px";
                var encoded = HtmlEncode(paragraphs[i].Trim()).Replace("\n", "<br />");
                sb.Append($@"<p style=""margin: 0 0 {marginBottom} 0; font-size: 15px; line-height: 1.65; color: {TextBodyColor};"">{encoded}</p>");
            }

            return sb.ToString();
        }

        private static bool IsFullHtmlDocument(string content)
        {
            var trimmed = content.AsSpan().TrimStart();
            return trimmed.StartsWith("<!DOCTYPE", StringComparison.OrdinalIgnoreCase)
                || trimmed.StartsWith("<html", StringComparison.OrdinalIgnoreCase);
        }

        private static string StripHtmlToPlainText(string html)
        {
            if (string.IsNullOrWhiteSpace(html))
            {
                return string.Empty;
            }

            var withoutStylesOrScripts = StyleOrScriptRegex().Replace(html, " ");
            var withBreaks = BlockTagRegex().Replace(withoutStylesOrScripts, "\n");
            var stripped = HtmlTagRegex().Replace(withBreaks, " ");
            var decoded = WebUtility.HtmlDecode(stripped);
            return MultiWhitespaceRegex().Replace(decoded, " ").Trim();
        }

        private static string BuildPreheaderFromText(string text, string fallback)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return fallback;
            }

            var singleLine = MultiWhitespaceRegex().Replace(text, " ").Trim();
            return singleLine.Length <= 140 ? singleLine : $"{singleLine[..137]}...";
        }

        private static string ResolveSupportEmail(string? supportEmail)
        {
            if (string.IsNullOrWhiteSpace(supportEmail))
            {
                return DefaultSupportEmail;
            }

            var trimmed = supportEmail.Trim();
            var start = trimmed.IndexOf('<');
            var end = trimmed.IndexOf('>');
            if (start >= 0 && end > start + 1)
            {
                var extracted = trimmed[(start + 1)..end].Trim();
                if (!string.IsNullOrWhiteSpace(extracted))
                {
                    return extracted;
                }
            }

            return trimmed;
        }

        private static string? NormalizeDisplayName(string? userName)
        {
            return string.IsNullOrWhiteSpace(userName) ? null : userName.Trim();
        }

        private static string HtmlEncode(string value)
        {
            return WebUtility.HtmlEncode(value ?? string.Empty);
        }

        [GeneratedRegex(@"<(style|script)\b[^>]*>[\s\S]*?</\1>", RegexOptions.IgnoreCase)]
        private static partial Regex StyleOrScriptRegex();

        [GeneratedRegex(@"</?(p|div|br|tr|li|h[1-6])\b[^>]*>", RegexOptions.IgnoreCase)]
        private static partial Regex BlockTagRegex();

        [GeneratedRegex(@"<[^>]+>")]
        private static partial Regex HtmlTagRegex();

        [GeneratedRegex(@"\s+")]
        private static partial Regex MultiWhitespaceRegex();
    }
}
