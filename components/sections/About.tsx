import { Section } from "@/components/ui/Section";
import { about, journey } from "@/data/profile";

export function About() {
  return (
    <Section id="about" title="From building applications to running what they run on">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="space-y-5 text-lg">
          {about.map((text, i) => (
            <p key={text} className={i ? "text-muted" : ""}>{text}</p>
          ))}
        </div>
        <ol className="relative space-y-9 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-line">
          <li aria-hidden className="draw-line absolute bottom-3 left-[5px] top-3 w-px bg-network" />
          {journey.map(({ when, title, text }, i) => (
            <li key={when} className="rise relative pl-9">
              <span
                aria-hidden
                className={`absolute left-0 top-2 size-[11px] rounded-full border-2 ${
                  i === journey.length - 1 ? "border-network bg-network" : "border-muted bg-navy"
                }`}
              />
              <p className="font-mono text-sm text-muted">{when}</p>
              <h3 className="mt-1 text-xl font-medium">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
