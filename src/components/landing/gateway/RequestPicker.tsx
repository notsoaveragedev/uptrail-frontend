import { gatewayRequest, REQUEST_KINDS, type RequestKind } from "@/lib/gateway";
import { BaseUrlChange } from "./BaseUrlChange";

type RequestPickerProps = {
  kind: RequestKind;
  onSend: (kind: RequestKind) => void;
};

export function RequestPicker({ kind, onSend }: RequestPickerProps) {
  return (
    <>
      <fieldset className="m-0 border-0 p-0">
        <legend className="sr-only">Send an example request</legend>
        {REQUEST_KINDS.map((option) => {
          const { label, hint } = gatewayRequest(option);
          return (
            <label
              key={option}
              className="group relative block cursor-pointer border-l border-line py-2.5 pl-5 text-subtle transition-colors hover:text-ink has-checked:border-accent has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="gateway-request"
                value={option}
                checked={option === kind}
                onChange={() => onSend(option)}
                onClick={() => option === kind && onSend(option)}
                className="sr-only"
              />
              <span className="block text-body lg:text-lead">{label}</span>
              <span className="block text-sm text-muted">{hint}</span>
            </label>
          );
        })}
      </fieldset>
      <BaseUrlChange />
    </>
  );
}
