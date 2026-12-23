import { Feature } from "../Feature";
import { GatewayDemo } from "./GatewayDemo";
import "./gateway.css";
import { RequestPicker } from "./RequestPicker";
import { useGatewayRun } from "./useGatewayRun";

export function GatewayFeature() {
  const { stageRef, kind, request, isFinished, isMasked, states, send } = useGatewayRun();

  return (
    <Feature
      id="gateway"
      title="One gateway for every model call"
      subtitle="Change one base URL. Send a request to see what happens to it."
      isMirrored
      art={
        <div ref={stageRef}>
          <GatewayDemo request={request} states={states} isMasked={isMasked} isFinished={isFinished} />
        </div>
      }
    >
      <RequestPicker kind={kind} onSend={send} />
    </Feature>
  );
}
