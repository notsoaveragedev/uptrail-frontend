import type { OutagePhase } from "@/lib/outage";

const STAGES: { title: string; body: string; phases: OutagePhase[] }[] = [
  { title: "Check", body: "from three regions at once", phases: ["healthy"] },
  { title: "Confirm", body: "with a second region, for 30s", phases: ["single", "confirming"] },
  { title: "Notify", body: "on-call by email, then Slack", phases: ["open"] },
];

export function PhaseList({ phase }: { phase: OutagePhase }) {
  return (
    <ol className="flex flex-col gap-3 lg:gap-6">
      {STAGES.map(({ title, body, phases }) => {
        const isActive = phases.includes(phase);
        return (
          <li key={title} aria-current={isActive ? "step" : undefined} className="text-body lg:text-lead">
            <span className={`transition-colors duration-500 ${isActive ? "text-ink" : "text-subtle"}`}>{title}</span>{" "}
            <span className={`text-muted transition-opacity duration-500 ${isActive ? "" : "lg:opacity-0"}`}>
              {body}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
