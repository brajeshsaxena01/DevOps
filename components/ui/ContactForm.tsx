"use client";

import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { sendContactEmail } from "@/lib/emailjs";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "sent" | "failed";

const fields: { name: Field; label: string; type?: string; autoComplete?: string }[] = [
  { name: "name", label: "Your name", autoComplete: "name" },
  { name: "email", label: "Your email", type: "email", autoComplete: "email" },
  { name: "message", label: "Message" },
];

function validate(data: FormData): Errors {
  const value = (field: Field) => String(data.get(field) ?? "").trim();
  const errors: Errors = {};
  if (!value("name")) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(value("email"))) errors.email = "Enter an email address I can reply to, like name@company.com.";
  if (value("message").length < 10) errors.message = "Write a message of at least 10 characters.";
  return errors;
}

/** Sends the message by email through EmailJS. */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found = validate(data);
    setErrors(found);
    const firstInvalid = fields.find(({ name }) => found[name]);
    if (firstInvalid) {
      setStatus("idle");
      form.current?.querySelector<HTMLElement>(`[name="${firstInvalid.name}"]`)?.focus();
      return;
    }
    // Bots fill the hidden field; pretend it worked and send nothing.
    if (String(data.get("company") ?? "")) {
      setStatus("sent");
      form.current?.reset();
      return;
    }
    setStatus("sending");
    try {
      const value = (field: Field) => String(data.get(field) ?? "").trim();
      await sendContactEmail({ name: value("name"), email: value("email"), message: value("message") });
      setStatus("sent");
      form.current?.reset();
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  const messages: Partial<Record<Status, string>> = {
    sent: "Message sent. I'll reply by email.",
    failed: `The message wasn't sent. Please email ${profile.email} instead.`,
  };

  return (
    <form
      ref={form}
      name="contact"
      noValidate
      onSubmit={onSubmit}
      className="well rounded-2xl p-5 md:p-8"
    >
      <p className="mb-7 font-mono text-sm">
        <span aria-hidden className="text-network">$ </span>
        <span className="terminal-type" style={{ "--n": 22, "--d": "1.4s", "--at": "0s" } as CSSProperties}>
          connect --with Brajesh
        </span>
      </p>
      <input type="hidden" name="form-name" value="contact" />
      <p hidden>
        <label>
          Leave this empty <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="space-y-6">
        {fields.map(({ name, label, type, autoComplete }) => {
          const error = errors[name];
          const shared = {
            id: `contact-${name}`,
            name,
            required: true,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `contact-${name}-error` : undefined,
            onChange: () => error && setErrors({ ...errors, [name]: undefined }),
            className:
              "mt-2 block w-full rounded-lg border border-field bg-graphite px-4 py-3 text-base text-ink transition-colors hover:border-ink focus:border-network aria-invalid:border-danger",
          };
          return (
            <div key={name}>
              <label htmlFor={shared.id} className="text-sm font-medium">{label}</label>
              {name === "message" ? <textarea rows={5} {...shared} /> : <input type={type ?? "text"} autoComplete={autoComplete} {...shared} />}
              {error && <p id={`contact-${name}-error`} className="mt-2 text-sm text-danger">{error}</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="min-h-12 rounded-full bg-network px-7 font-semibold text-navy transition-colors hover:bg-ink disabled:bg-muted"
        >
          {status === "sending" ? "Sending" : "Send message"}
        </button>
        <p role="status" className={`text-sm ${status === "failed" ? "text-danger" : "text-ink"}`}>{messages[status]}</p>
      </div>
    </form>
  );
}
