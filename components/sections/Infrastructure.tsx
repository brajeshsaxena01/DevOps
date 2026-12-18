import { ArchitectureDiagram } from "@/components/ui/ArchitectureDiagram";
import { Section } from "@/components/ui/Section";

export function Infrastructure() {
  return (
    <Section
      id="infrastructure"
      title="How a request reaches a server"
      intro="A typical layout built from the AWS services I work with. Select any part to see what it does, or break something and watch it recover."
      raised
    >
      <ArchitectureDiagram />
    </Section>
  );
}
