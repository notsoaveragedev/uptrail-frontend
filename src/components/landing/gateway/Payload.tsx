import type { GatewayRequest } from "@/lib/gateway";

type PayloadProps = { request: GatewayRequest; isMasked: boolean };

export function Payload({ request, isMasked }: PayloadProps) {
  const { prompt, mask } = request;
  const [before, after] = mask ? prompt.split(mask.from) : [prompt, ""];

  return (
    <p className="enter mb-3 ml-auto w-fit max-w-[92%] rounded-xl rounded-br-xs border border-line bg-white px-4 py-3 text-body">
      {before}
      {mask && (
        <span key={String(isMasked)} className={isMasked ? "payload-mask" : undefined}>
          {isMasked ? mask.to : mask.from}
        </span>
      )}
      {after}
    </p>
  );
}
