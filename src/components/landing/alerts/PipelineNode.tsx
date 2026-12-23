import type { CSSProperties, ReactNode } from "react";

export type NodeTone = "plain" | "up" | "down" | "degraded" | "active";

type PipelineNodeProps = {
  title: string;
  tone?: NodeTone;
  isWide?: boolean;
  position: { x: number; y: number; width: number };
  children: ReactNode;
};

export function PipelineNode({ title, tone = "plain", isWide = false, position, children }: PipelineNodeProps) {
  const style = {
    "--x": `${position.x}%`,
    "--y": `${position.y}%`,
    "--width": `${position.width}%`,
  } as CSSProperties;

  return (
    <div data-tone={tone} data-wide={isWide} style={style} className="pipeline-node">
      <p className="flex items-center gap-2 border-b border-line px-3 py-2 font-mono text-xs">
        <span aria-hidden className="node-light" />
        {title}
      </p>
      <div className="flex flex-col gap-1.5 px-3 py-2.5">{children}</div>
    </div>
  );
}
