import { DrawerSection } from "./DrawerSection";

type HeaderListProps = {
  title: string;
  headers: Record<string, string> | null;
};

export function HeaderList({ title, headers }: HeaderListProps) {
  const entries = Object.entries(headers ?? {});

  return (
    <DrawerSection title={title}>
      {entries.length === 0 ? (
        <p className="text-xs text-subtle">Headers are stored for failed checks only.</p>
      ) : (
        <dl className="-mx-5 -mb-4 divide-y divide-line border-t border-line font-mono text-xs">
          {entries.map(([name, value]) => (
            <div key={name} className="grid grid-cols-[minmax(0,9rem)_1fr] gap-4 px-5 py-2">
              <dt className="truncate text-subtle" title={name}>
                {name}
              </dt>
              <dd className="break-all text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </DrawerSection>
  );
}
