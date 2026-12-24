// EmailJS account shared with my-portfolio. The public key is meant to ship to the browser.
const EMAILJS = {
  serviceId: "service_bhw26dm",
  templateId: "template_pglijq8",
  publicKey: "piCa0oCX2nSer1d1v",
};

/** Sends the contact form through EmailJS's REST API, the same template my-portfolio uses. */
export async function sendContactEmail({ name, email, message }: { name: string; email: string; message: string }) {
  const subject = `Portfolio contact from ${name}`;
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS.serviceId,
      template_id: EMAILJS.templateId,
      user_id: EMAILJS.publicKey,
      // my-portfolio's form sends name, email, subject and message; the aliases cover the default EmailJS template.
      template_params: { name, email, subject, message, from_name: name, from_email: email, reply_to: email },
    }),
  });
  if (!response.ok) throw new Error(`EmailJS ${response.status}: ${await response.text()}`);
}
