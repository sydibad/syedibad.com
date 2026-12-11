import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendInquiry(to: string, message: string) {
  const transport = getTransporter();
  if (!transport) return false;
  await transport.sendMail({
    from: process.env.MAIL_FROM || "Syed Ibad <hello@syedibad.com>",
    to,
    subject: "New project inquiry — syedibad.com",
    text: message,
  });
  return true;
}
