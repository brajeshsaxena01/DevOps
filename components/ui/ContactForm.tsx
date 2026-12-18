"use client";

import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { profile } from "@/data/profile";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "sent" | "failed" | "local";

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

/** Posts to Netlify Forms, which finds this form in the built HTML through data-netlify. */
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
    // A local server accepts the request but delivers nothing, so don't claim success.
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
      setStatus("local");
      return;
    }
    setStatus("sending");
    try {
      const body = new URLSearchParams();
      data.forEach((value, key) => body.append(key, String(value)));
      const response = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      form.current?.reset();
    } catch {
      setStatus("failed");
    }
  };

  const messages: Partial<Record<Status, string>> = {
    sent: "Message sent. I'll reply by email.",
    failed: `The message wasn't sent. Please email ${profile.email} instead.`,
    local: "The form is valid. Sending starts working once the site is on Netlify.",
  };

  return (
    <form
      ref={form}
      name="contact"
      method="POST"
      data-netlify="true"
      data-netlify-honeypot="company"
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
