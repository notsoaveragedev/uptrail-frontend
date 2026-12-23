import { START_OPTIONS } from "@/lib/dashboards";
import { StartOptionCard } from "./StartOptionCard";

export function TemplateGallery({ onPick }: { onPick: (templateId: string) => void }) {
  return (
    <section aria-labelledby="templates-title" className="flex flex-col gap-3">
      <h2 id="templates-title" className="text-md font-medium">
        Start a new one
      </h2>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {START_OPTIONS.map((option) => (
          <li key={option.id} className="flex">
            <button
              type="button"
              onClick={() => onPick(option.id)}
              className="w-full cursor-pointer bg-card p-4 text-left -outline-offset-2 transition-colors hover:bg-panel"
            >
              <StartOptionCard option={option} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
