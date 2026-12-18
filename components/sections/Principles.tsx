import { Section } from "@/components/ui/Section";
import { principles } from "@/data/profile";

export function Principles() {
  return (
    <Section id="principles" title="How I approach infrastructure">
      <ul className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map(({ title, text, code }) => (
          <li key={title} className="rise flex min-w-0 flex-col">
            <h3 className="text-2xl font-medium leading-tight">{title}</h3>
            <p className="mb-5 mt-3 text-muted">{text}</p>
            <code className="well mt-auto block overflow-x-auto whitespace-nowrap rounded-lg px-4 py-3 text-[13px] text-network">{code}</code>
          </li>
        ))}
      </ul>
    </Section>
  );
}
