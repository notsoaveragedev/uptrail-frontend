import type { ReactNode } from "react";
import { LuCheck, LuClock, LuMail, LuX } from "react-icons/lu";
import { Loader } from "@/components/ui/Loader";
import type { AuthTrace } from "@/lib/authTrace";
import { AuthHeading } from "./AuthHeading";

const TONES = {
  pending: { icon: <Loader label="Working" className="text-accent" />, className: "bg-accent-soft" },
  info: { icon: <LuMail />, className: "bg-accent-soft text-accent" },
  success: { icon: <LuCheck />, className: "bg-up-soft text-up" },
  warning: { icon: <LuClock />, className: "bg-degraded-soft text-degraded" },
  error: { icon: <LuX />, className: "bg-down-soft text-down" },
};

type AuthNoticeProps = {
  tone: keyof typeof TONES;
  trace: AuthTrace;
  title: string;
  description: ReactNode;
  children?: ReactNode;
};

export function AuthNotice({ tone, trace, title, description, children }: AuthNoticeProps) {
  const { icon, className } = TONES[tone];

  return (
    <>
      <span className={`mb-6 flex size-11 items-center justify-center rounded-lg [&_svg]:size-5 ${className}`}>
        {icon}
      </span>
      <AuthHeading trace={trace} title={title} description={description} />
      {children && <div className="flex flex-col gap-3">{children}</div>}
    </>
  );
}
