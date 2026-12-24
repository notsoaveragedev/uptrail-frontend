import type { ReactNode } from "react";
import { LuSmartphone } from "react-icons/lu";

type SignInPathProps = {
  icon: ReactNode;
  title: string;
  detail: ReactNode;
  isLinked: boolean;
  hasSecondStep: boolean;
  action: ReactNode;
};

export function SignInPath({ icon, title, detail, isLinked, hasSecondStep, action }: SignInPathProps) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-4 py-3.5 md:grid-cols-[14rem_minmax(0,1fr)_8rem] md:px-5">
      <span className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className={`flex size-5 shrink-0 items-center justify-center ${isLinked ? "" : "opacity-50"}`}
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-medium text-ink">{title}</span>
          <span className="truncate text-xs text-muted">{detail}</span>
        </span>
      </span>
      <span className="max-md:order-last max-md:col-span-2 max-md:empty:hidden">
        {isLinked && <Path hasSecondStep={hasSecondStep} />}
      </span>
      <span className="justify-self-end">{action}</span>
    </li>
  );
}

function Path({ hasSecondStep }: { hasSecondStep: boolean }) {
  return (
    <span className="phase-bar flex items-center gap-2 text-xs">
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-ink" />
      <Line />
      {hasSecondStep ? (
        <span className="flex shrink-0 items-center gap-1.5 text-ink">
          <LuSmartphone aria-hidden className="size-3.5" />
          Code from your phone
        </span>
      ) : (
        <span className="shrink-0 text-degraded">No second step</span>
      )}
      <Line isOpen={!hasSecondStep} />
      <span className="shrink-0 text-ink">Signed in</span>
    </span>
  );
}

function Line({ isOpen = false }: { isOpen?: boolean }) {
  return (
    <span
      aria-hidden
      className={`h-0 min-w-3 flex-1 border-t ${isOpen ? "border-dashed border-degraded" : "border-line-strong"}`}
    />
  );
}
