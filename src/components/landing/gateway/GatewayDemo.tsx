import type { GatewayRequest, StageId, StageState } from "@/lib/gateway";
import { Payload } from "./Payload";
import { StageList } from "./StageList";

type GatewayDemoProps = {
  request: GatewayRequest;
  states: Record<StageId, StageState>;
  isMasked: boolean;
  isFinished: boolean;
};

export function GatewayDemo({ request, states, isMasked, isFinished }: GatewayDemoProps) {
  return (
    <div className="mx-auto w-full max-w-160">
      <Payload key={request.label} request={request} isMasked={isMasked} />
      <StageList states={states} />
      <p
        role="status"
        className="mt-3 flex min-h-13 items-center rounded-lg border border-line bg-panel px-4 py-2 text-body"
      >
        {isFinished ? (
          <span className="enter">{request.outcome}</span>
        ) : (
          <span className="text-subtle">Request in progress</span>
        )}
      </p>
    </div>
  );
}
