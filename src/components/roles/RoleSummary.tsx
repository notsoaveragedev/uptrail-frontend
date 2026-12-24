import { PERMISSION_RESOURCES, permissionSummary } from "@/lib/permissions";

export function RoleSummary({ selected }: { selected: Set<string> }) {
  const granted = permissionSummary(selected);
  const missing = PERMISSION_RESOURCES.filter((resource) => !granted.some((item) => item.resource === resource.label));

  return (
    <div className="flex flex-col gap-4 p-4 md:p-5">
      <h3 className="font-medium text-ink">What this role can do</h3>
      {granted.length === 0 ? (
        <p className="text-muted">Nothing yet. Tick permissions to grant access.</p>
      ) : (
        <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-2">
          {granted.map((item) => (
            <div key={item.resource} className="contents">
              <dt className="text-ink">{item.resource}</dt>
              <dd className="text-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {missing.length > 0 && (
        <p className="border-t border-line pt-4 text-muted">
          <span className="text-ink">No access to</span>{" "}
          {missing.map((resource) => resource.label.toLowerCase().replace("api", "API")).join(", ")}.
        </p>
      )}
      <p className="border-t border-line pt-4 text-xs text-muted">
        Applies to the whole organization. A project role on a member replaces it inside that project.
      </p>
    </div>
  );
}
