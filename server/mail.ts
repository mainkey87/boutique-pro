import { Resend } from "resend";
import { getResendConfig } from "./config";

type PasswordResetEmailInput = {
  to: string;
  resetUrl: string;
  firstName?: string | null;
};

function getResendClient(): Resend | null {
  const resendConfig = getResendConfig();
  if (!resendConfig) {
    return null;
  }

  return new Resend(resendConfig.apiKey);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function isResendConfigured(): boolean {
  return getResendConfig() !== null;
}

export async function sendPasswordResetEmail({ to, resetUrl, firstName }: PasswordResetEmailInput): Promise<void> {
  const resend = getResendClient();
  const resendConfig = getResendConfig();

  if (!resend || !resendConfig) {
    throw new Error("Resend is not configured");
  }

  const safeFirstName = firstName?.trim() ? escapeHtml(firstName.trim()) : null;
  const safeResetUrl = escapeHtml(resetUrl);
  const greeting = safeFirstName ? `Bonjour ${safeFirstName},` : "Bonjour,";

  await resend.emails.send({
    from: `${resendConfig.fromName} <${resendConfig.fromEmail}>`,
    to,
    replyTo: resendConfig.replyTo,
    subject: "Reinitialisation de votre mot de passe",
    text: [
      `${safeFirstName ? `Bonjour ${firstName},` : "Bonjour,"}`,
      "",
      "Vous avez demande la reinitialisation de votre mot de passe.",
      "Ouvrez ce lien pour choisir un nouveau mot de passe:",
      resetUrl,
      "",
      "Si vous n'etes pas a l'origine de cette demande, vous pouvez ignorer cet email.",
    ].join("\n"),
    html: `
      <div style="font-family: Georgia, serif; max-width: 640px; margin: 0 auto; padding: 32px; color: #1f1a17; background: #f7f1ea;">
        <p style="margin: 0 0 16px; font-size: 16px;">${greeting}</p>
        <h1 style="margin: 0 0 16px; font-size: 28px; font-weight: 600;">Reinitialisez votre mot de passe</h1>
        <p style="margin: 0 0 24px; line-height: 1.7; font-size: 15px;">
          Nous avons recu une demande de reinitialisation pour votre compte client LUXE.
          Cliquez sur le bouton ci-dessous pour definir un nouveau mot de passe.
        </p>
        <p style="margin: 0 0 24px;">
          <a href="${safeResetUrl}" style="display: inline-block; background: #1f1a17; color: #f7f1ea; text-decoration: none; padding: 14px 24px; letter-spacing: 0.08em; text-transform: uppercase; font-size: 12px;">
            Reinitialiser mon mot de passe
          </a>
        </p>
        <p style="margin: 0 0 12px; line-height: 1.7; font-size: 14px; color: #5c544d;">
          Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur:
        </p>
        <p style="margin: 0 0 24px; word-break: break-all; font-size: 13px; color: #5c544d;">${safeResetUrl}</p>
        <p style="margin: 0; line-height: 1.7; font-size: 14px; color: #5c544d;">
          Si vous n'etes pas a l'origine de cette demande, vous pouvez ignorer cet email.
        </p>
      </div>
    `,
  });
}