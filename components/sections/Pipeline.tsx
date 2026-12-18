import { PipelinePanel } from "@/components/ui/PipelinePanel";
import { Section } from "@/components/ui/Section";
import { Tilt } from "@/components/ui/Tilt";

export function Pipeline() {
  return (
    <Section
      id="pipeline"
      title="From commit to server"
      intro="Deployments I set up with GitHub Actions: the branch you push to decides where the code goes."
    >
      <Tilt strength={3}>
        <PipelinePanel />
      </Tilt>
    </Section>
  );
}
