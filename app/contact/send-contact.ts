import { metric } from "@vercel/functions";
import nodemailer from "nodemailer";
import { contactEmail, emailLimit, messageLimit } from "./contact-details";

const emailPattern = /^[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i;

type ContactResult =
  | { ok: true }
  | { ok: false; status: 400 | 502 | 503; error: string };

export async function sendContact(payload: Record<string, unknown>): Promise<ContactResult> {
  const { email, message, website } = payload;
  if (typeof website === "string" && website.trim()) return { ok: true };

  const address = typeof email === "string" ? email.trim() : "";
  if (address.length > emailLimit || !emailPattern.test(address)) {
    return { ok: false, status: 400, error: "Enter a complete email address, such as you@example.com." };
  }

  if (typeof message !== "string" || !message.trim() || message.length > messageLimit) {
    return { ok: false, status: 400, error: "Enter a message between 1 and 5,000 characters." };
  }

  const text = message.trim();
  const user = process.env.ZOHO_SMTP_USER || contactEmail;
  const password = process.env.ZOHO_SMTP_PASSWORD;
  if (!password) {
    metric("contact.submission", 1, { outcome: "unconfigured" });
    console.error("Contact email is not configured.");
    return { ok: false, status: 503, error: "Message delivery is unavailable. Please email me directly." };
  }

  const startedAt = performance.now();
  let outcome = "error";
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.ZOHO_SMTP_HOST || "smtppro.zoho.com",
      port: 465,
      secure: true,
      auth: { user, pass: password },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });
    const result = await transporter.sendMail({
      from: { name: "Parker Website", address: user },
      to: contactEmail,
      replyTo: { name: "", address },
      subject: "New message from parkerparkerparker.com",
      text: `From: ${address}\n\n${text}`,
    });
    if (!result.accepted.includes(contactEmail)) throw new Error("Zoho did not accept the recipient.");

    outcome = "sent";
    return { ok: true };
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : "SMTP_ERROR";
    console.error("Contact email delivery failed:", code);
    return { ok: false, status: 502, error: "Your message could not be sent. Try again or email me directly." };
  } finally {
    metric("contact.submission", 1, { outcome });
    metric("contact.smtp.duration_ms", performance.now() - startedAt, { outcome });
  }
}
