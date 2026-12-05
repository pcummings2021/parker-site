"use client";

import { useActionState } from "react";
import { submitContact } from "./actions";
import { contactEmail, emailLimit, messageLimit } from "./contact-details";

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, null, "/contact");

  return (
    <form action={action} className="contact-form" aria-label="Contact form">
      <fieldset key={state?.submission ?? 0} className="contact-fields" disabled={pending}>
        <div hidden aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div>
          <label htmlFor="email">Your email</label>
          <input id="email" name="email" type="email" required maxLength={emailLimit} autoComplete="email" className="contact-field" defaultValue={state?.fields?.email} />
        </div>
        <div>
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" required maxLength={messageLimit} rows={5} className="contact-field" defaultValue={state?.fields?.message} />
        </div>
      </fieldset>
      <div>
        <button type="submit" disabled={pending} className="contact-button">
          {pending ? "Sending…" : "Send message"}
        </button>
        <p role="status" className="contact-status">
          {!pending && state?.outcome === "sent" && "Message sent. Thank you for reaching out."}
          {!pending && state?.outcome === "error" && state.message}
        </p>
        {!pending && state?.outcome === "error" && <a href={`mailto:${contactEmail}`}>Email Parker directly</a>}
      </div>
    </form>
  );
}
