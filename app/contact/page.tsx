import type { Metadata } from "next";
import ContactForm from "./contact-form";
import { contactEmail } from "./contact-details";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: "Get in touch with Parker about a collaboration or project.",
};

export const maxDuration = 30;

export default function ContactPage() {
  return (
    <main id="main-content" className="page contact-page">
      <h1>Contact</h1>
      <div className="page-content">
        <p>For opportunities, projects, or questions, use the form or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
        <ContactForm />
      </div>
    </main>
  );
}
