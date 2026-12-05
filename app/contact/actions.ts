"use server";

import { emailLimit, messageLimit, type ContactState } from "./contact-details";
import { sendContact } from "./send-contact";

export async function submitContact(previous: ContactState | null, form: FormData): Promise<ContactState> {
  const email = form.get("email");
  const message = form.get("message");
  const result = await sendContact({ email, message, website: form.get("website") });
  const submission = (previous?.submission ?? 0) + 1;

  if (result.ok) return { submission, outcome: "sent" };

  return {
    submission,
    outcome: "error",
    message: result.error,
    fields: {
      email: typeof email === "string" ? email.slice(0, emailLimit) : "",
      message: typeof message === "string" ? message.slice(0, messageLimit) : "",
    },
  };
}
