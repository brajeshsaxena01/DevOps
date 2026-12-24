import { ButtonLink, newTab } from "@/components/ui/ButtonLink";
import { ContactForm } from "@/components/ui/ContactForm";
import { Waves } from "@/components/water/Waves";
import { profile } from "@/data/profile";

const links = [
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "GitHub", href: profile.links.github },
  { label: "LeetCode", href: profile.links.leetcode },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-graphite/60 pt-24 md:pt-32">
      <Waves />
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <h2 id="contact-title" className="text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
              Let&apos;s build something reliable, scalable and impactful.
            </h2>
            <p className="mt-6 text-lg text-muted">
              I am based in {profile.location} and available to relocate and join immediately.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-8 inline-block break-all font-display text-2xl text-network underline decoration-network/40 underline-offset-8 transition-colors hover:decoration-network"
            >
              {profile.email}
            </a>
            <p className="mt-4">
              <a
                href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}
                className="inline-block font-display text-xl text-network underline decoration-network/40 underline-offset-8 transition-colors hover:decoration-network"
              >
                {profile.phone}
              </a>
            </p>
            <div className="mt-8">
              <ButtonLink href={profile.resume} download>Download resume</ButtonLink>
            </div>
          </div>
          <ContactForm />
        </div>
        <footer className="mt-24 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-8 text-sm text-muted">
          <p>{profile.name}</p>
          <ul className="flex gap-6">
            {links.map(({ label, href }) => (
              <li key={label}>
                <a href={href} {...newTab(href)} className="block py-2 underline-offset-4 hover:text-ink hover:underline">
                  {label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </section>
  );
}
