import { PermissionButton } from "@/components/rbac/PermissionButton";

const DAYS = Array.from({ length: 60 }, (_, index) => index);

export function StatusPagesEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span aria-hidden className="phase-bar flex h-7 w-full max-w-120 gap-px">
        {DAYS.map((day) => (
          <span key={day} className="min-w-0 flex-1 border border-line-strong" />
        ))}
      </span>
      <p className="max-w-96 text-muted">Give customers one address to check when something looks wrong.</p>
      <PermissionButton permission="statuspage:edit" type="primary" onClick={onCreate}>
        New status page
      </PermissionButton>
    </div>
  );
}
