import { Section } from "@/components/ui/Section";
import { SkillBoard, type SkillKey } from "@/components/ui/SkillBoard";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";

const skills: SkillKey[] = skillGroups.flatMap(({ title, tone, skills }) =>
  skills.map((skill) => ({
    ...skill,
    tone,
    group: title,
    projects: projects.filter((project) => project.stack.includes(skill.name)).map((project) => project.title),
  })),
);

export function Skills() {
  return (
    <Section id="skills" title="Tools I work with" intro="Pick a tool to see what I use it for and where." raised>
      <SkillBoard skills={skills} groups={skillGroups.map((group) => group.title)} />
    </Section>
  );
}
