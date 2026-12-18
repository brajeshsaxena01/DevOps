import { Section } from "@/components/ui/Section";
import { company, roles } from "@/data/experience";

export function Experience() {
  return (
    <Section id="experience" title="Experience" intro={`Two roles at ${company}, moving steadily towards infrastructure.`}>
      <div className="relative space-y-12 pl-7 md:pl-12">
        <span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-line" />
        <span aria-hidden className="draw-line absolute bottom-0 left-[5px] top-3 w-0.5 bg-network" />
        {roles.map(({ title, period, summary, points }, i) => (
          <details key={title} open={i === 0} className="group relative">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="absolute -left-7 top-1.5 size-3 rounded-full bg-network ring-4 ring-navy md:-left-12" />
              <span className="font-mono text-sm text-network">{period}</span>
              <h3 className="mt-2 max-w-3xl text-2xl font-medium leading-tight transition-colors group-hover:text-network md:text-3xl">{title}</h3>
              <span className="mt-3 block max-w-2xl text-muted">{summary}</span>
              <span className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">
                <span className="group-open:hidden">Show the work</span>
                <span className="hidden group-open:inline">Hide the work</span>
              </span>
            </summary>
            <dl className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {points.map(({ area, text }) => (
                <div key={area} className="device rise rounded-xl p-5">
                  <dt className="font-display text-lg font-medium">{area}</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </Section>
  );
}
