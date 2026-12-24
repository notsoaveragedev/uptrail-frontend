import type { ReactNode } from "react";

type SettingsRowProps = { title: string; description: string; children: ReactNode };

export function SettingsRow({ title, description, children }: SettingsRowProps) {
  return (
    <div className="grid gap-3 px-4 py-5 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-8 md:px-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-ink">{title}</h3>
        <p className="text-muted">{description}</p>
      </div>
      <div className="min-w-0 md:max-w-lg">{children}</div>
    </div>
  );
}

type ActionRowProps = { title: string; description: ReactNode; action: ReactNode };

export function ActionRow({ title, description, action }: ActionRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 md:px-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-ink">{title}</h3>
        <p className="text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
