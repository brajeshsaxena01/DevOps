import type { ReactNode } from "react";
import { Section } from "@/components/ui/Section";
import { ProjectDiagram } from "@/components/ui/ProjectDiagram";
import { projects } from "@/data/projects";
import type { Project } from "@/data/types";

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h4 className="font-medium">{title}</h4>
      <div className="mt-2 text-muted">{children}</div>
    </div>
  );
}

function CaseStudy({ project }: { project: Project }) {
  return (
    <div className="grid gap-10 pb-14 pt-10 md:grid-cols-2">
      <div className="space-y-8">
        <Detail title="The problem">{project.problem}</Detail>
        <Detail title="What I did">
          <ul className="list-disc space-y-1.5 pl-5 marker:text-network">
            {project.contribution.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Detail>
        <Detail title="Result">{project.outcome}</Detail>
      </div>
      <div className="space-y-8">
        <Detail title="Challenges and solutions">
          <dl className="space-y-4">
            {project.challenges.map(({ problem, solution }) => (
              <div key={problem}>
                <dt className="text-ink">{problem}</dt>
                <dd>{solution}</dd>
              </div>
            ))}
          </dl>
        </Detail>
        <Detail title="Technology">
          <p className="font-mono text-sm leading-relaxed">{project.stack.join(", ")}</p>
        </Detail>
        {project.link && (
          <a href={project.link.href} className="inline-block text-network underline underline-offset-4">{project.link.label}</a>
        )}
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Projects" intro="Work from my time at Visioapps. Open a project for the engineering detail." raised>
      <div className="border-t border-line">
        {projects.map((project, i) => (
          <details key={project.id} open={i === 0} className="group border-b border-line">
            <summary className="grid cursor-pointer list-none gap-x-10 gap-y-2 py-8 md:grid-cols-[1fr_1fr_auto] [&::-webkit-details-marker]:hidden">
              <h3 className="text-2xl font-medium leading-tight transition-colors group-hover:text-network md:text-3xl">
                {project.title}{" "}
                <span className="mt-2 block font-sans text-sm font-normal text-cloud">{project.context}</span>
              </h3>
              <span className="text-muted">{project.overview}</span>
              <span aria-hidden className="self-start text-3xl font-light leading-none text-muted transition-transform group-open:rotate-45 max-md:hidden">+</span>
            </summary>
            <ProjectDiagram diagram={project.diagram} />
            <CaseStudy project={project} />
          </details>
        ))}
      </div>
    </Section>
  );
}
