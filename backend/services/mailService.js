import nodemailer from "nodemailer";
import { Resend } from "resend";

// Outgoing email. MAIL_PROVIDER picks the transport (config/env.js validates it):
//   resend    real delivery through Resend's HTTPS API (port 443), using
//             RESEND_API_KEY and MAIL_FROM. For hosts that block outbound SMTP
//             ports, e.g. Render's free plan (25, 465 and 587).
//   smtp      real delivery through any SMTP server (Resend, Brevo, SES, Gmail
//             app password, ...), using SMTP_HOST/PORT/USER/PASS and MAIL_FROM.
//   console   default outside production. Prints each message, links included,
//             to the server log so the flows can be used locally. Refused in
//             production, where the log would hold working reset links.
//   disabled  default in production. Sends nothing; the requests that send
//             mail still succeed, so the response never reveals it.
// Each provider has the signature send({ to, subject, text, html, messageId? })
// and rejects when the message was not accepted. messageId (optional) sets a
// fixed Message-ID header, e.g. so a resent message carries the same id.

let smtpTransport;

function smtp(env = process.env) {
    smtpTransport ??= nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT || 587),
        // Implicit TLS on 465; elsewhere STARTTLS, required unless SMTP_SECURE
        // is explicitly "false" (a local relay without TLS).
        secure: env.SMTP_SECURE ? env.SMTP_SECURE === "true" : Number(env.SMTP_PORT) === 465,
        requireTLS: !env.SMTP_SECURE && Number(env.SMTP_PORT) !== 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
    });
    return smtpTransport;
}

// One HTTPS request per message; a hung request still fails (and the caller
// answers 503) instead of holding the response open.
const RESEND_TIMEOUT_MS = 15_000;

let resendClient;

function resend(env = process.env) {
    resendClient ??= new Resend(env.RESEND_API_KEY);
    return resendClient;
}

// Test seam: replaces the Resend client (null restores the real one), so tests
// never call the API.
export function setResendClient(client) {
    resendClient = client ?? undefined;
}

const PROVIDERS = {
    // messageId is not sent: Resend's API documents no custom Message-ID, and
    // its idempotency key would silently drop a deliberate resend (e.g. an
    // admin resending a refund email) for 24 hours. Resent mail just gets a
    // new Message-ID.
    resend: async ({ to, subject, text, html }) => {
        const { data, error } = await resend().emails.send(
            { from: process.env.MAIL_FROM, to, subject, text, html },
            { signal: AbortSignal.timeout(RESEND_TIMEOUT_MS) },
        );
        // The SDK reports API and network failures in `error` instead of
        // throwing. Its name (e.g. validation_error), status and message go to
        // the log via sendMail, with any address in the message masked; never
        // the API key or the message body.
        if (error || !data?.id) {
            const message = String(error?.message || "Resend did not accept the message").replace(/[^\s<>"'`(),;:]+@[^\s<>"'`(),;:]+/g, maskAddress);
            throw Object.assign(new Error(message), {
                code: error?.name, responseCode: error?.statusCode ?? undefined,
            });
        }
    },
    smtp: async ({ to, subject, text, html, messageId }) => {
        const info = await smtp().sendMail({ from: process.env.MAIL_FROM, to, subject, text, html, ...(messageId && { messageId }) });
        // The server can accept the connection but refuse the recipient.
        if (!info.accepted?.includes(to)) {
            throw Object.assign(new Error("recipient rejected by the SMTP server"), { response: info.response });
        }
    },
    console: async ({ to, subject, text }) => {
        console.log(`[mail:console] To: ${to}\nSubject: ${subject}\n\n${text}\n[/mail:console]`);
    },
    disabled: async () => {
        throw new Error("MAIL_PROVIDER is disabled; nothing was sent");
    },
};

export function mailProvider(env = process.env) {
    return env.MAIL_PROVIDER || (env.NODE_ENV === "production" ? "disabled" : "console");
}

export const MAIL_PROVIDERS = Object.keys(PROVIDERS);

// "harsh@example.com" -> "h***@example.com": enough to match a log line to a
// report without writing full addresses to the log.
export const maskAddress = (address) => String(address).replace(/^(.).*(@.*)$/, "$1***$2");

// Resolves true when the provider accepted the message, false otherwise; never
// rejects. A failure is logged with the provider's diagnostics (error code,
// SMTP reply) but never the message body, which holds the token.
export async function sendMail(message, label) {
    try {
        await PROVIDERS[mailProvider()](message);
        return true;
    } catch (error) {
        const details = [error?.code, error?.responseCode, error?.command, error?.response]
            .filter(Boolean).join(" | ");
        console.error(`Failed to send ${label} email to ${maskAddress(message.to)} via ${mailProvider()}: ${error?.message ?? "unknown error"}${details ? ` (${details})` : ""}`);
        return false;
    }
}

// Frontend URL for a link in an email (CLIENT_URL is an exact origin).
export function appLink(path, token) {
    return `${process.env.CLIENT_URL}${path}?token=${encodeURIComponent(token)}`;
}
