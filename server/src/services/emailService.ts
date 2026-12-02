import nodemailer from 'nodemailer';
import { env } from '../config/env';

function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

/**
 * Resolves the primary frontend URL for links in transactional emails.
 * Prefers explicit FRONTEND_URL, then the first non-localhost HTTPS origin
 * in comma-separated CLIENT_URL, falling back to the first CLIENT_URL entry.
 */
export function resolveFrontendBaseUrl(): string {
  const explicit = (env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;

  const candidates = (env.CLIENT_URL || '')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const prodHttps = candidates.find(
    (u) => /^https:\/\//i.test(u) && !/localhost|127\.0\.0\.1/i.test(u)
  );
  return prodHttps || candidates[0] || 'http://localhost:5173';
}

/**
 * Send a password reset email containing the reset link.
 * Never logs SMTP credentials, the raw token, or the full reset URL.
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  fullName: string,
  rawToken: string
): Promise<boolean> {
  const baseUrl = resolveFrontendBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

  if (!isSmtpConfigured()) {
    const domain = toEmail.split('@')[1] || 'unknown';
    console.info(
      `[EmailService] SMTP not configured; password reset email skipped for *@${domain}.`
    );
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const safeName = (fullName || 'Wedding Host').replace(/[<>]/g, '').trim();

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: toEmail,
      subject: 'Reset Your Wedding Invitation Account Password',
      text: [
        `Hello ${safeName},`,
        '',
        'We received a request to reset the password for your Wedding Invitation account.',
        'Use the link below to set a new password (valid for 15 minutes):',
        '',
        resetUrl,
        '',
        'If you did not request a password reset, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; background: #FAF9F6; color: #1C1A17; padding: 32px; border: 1px solid #E6DFD1; max-width: 560px; margin: 0 auto;">
          <h2 style="margin: 0 0 12px; color: #183D32;">Reset Your Password</h2>
          <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #3D3830;">
            Hello ${safeName},
          </p>
          <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #3D3830;">
            We received a request to reset the password for your Wedding Invitation account. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong> and can only be used once.
          </p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: #183D32; color: #FAF9F6; text-decoration: none; padding: 12px 24px; font-family: Arial, sans-serif; font-size: 13px; font-weight: bold; letter-spacing: 0.08em; text-transform: uppercase;">
              Reset Password
            </a>
          </p>
          <p style="font-family: Arial, sans-serif; font-size: 12px; line-height: 1.5; color: #6B645A;">
            If you did not request this, you can safely ignore this email and your password will remain unchanged.
          </p>
        </div>
      `,
    });
    return true;
  } catch (err: any) {
    const code = err?.code || err?.responseCode || 'SMTP_ERROR';
    console.error(`[EmailService] Failed to send password reset email (${code}).`);
    throw err;
  }
}
