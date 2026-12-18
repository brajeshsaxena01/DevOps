import type { ReactNode } from "react";
import { Waves } from "@/components/water/Waves";

type Props = {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
  /** A raised sheet with waves along its edges. */
  raised?: boolean;
};

export function Section({ id, title, intro, children, raised = false }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative py-24 md:py-36 ${raised ? "bg-graphite/60" : ""}`}>
      {raised && <Waves />}
      {raised && <Waves flipped />}
      <div className="shell">
        <header className="mb-12 max-w-3xl md:mb-16">
          <h2 id={`${id}-title`} className="text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
            {title}
          </h2>
          {intro && <p className="mt-5 max-w-2xl text-lg text-muted">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
