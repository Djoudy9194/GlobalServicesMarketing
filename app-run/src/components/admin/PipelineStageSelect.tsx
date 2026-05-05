import type { PipelineStage } from "@/lib/types/crm";

const stages: PipelineStage[] = ["inbox", "discovery", "strategy", "proposal", "negotiation", "closed"];

export function PipelineStageSelect({ value, name = "pipeline_stage" }: { value: PipelineStage; name?: string }) {
  return (
    <select className="field" name={name} defaultValue={value}>
      {stages.map((stage) => (
        <option key={stage} value={stage}>
          {stage}
        </option>
      ))}
    </select>
  );
}