import { CHANNEL_TYPE_LABELS, CHANNEL_TYPES } from "@/lib/alerts";
import { TARGET_FIELD } from "@/lib/alertLists";
import type { ChannelType } from "@/types/alerts";
import { ChannelIcon } from "./ChannelIcon";

export function ChannelTypeCells({ onPick }: { onPick: (type: ChannelType) => void }) {
  return (
    <ul className="grid gap-px bg-line sm:grid-cols-2">
      {CHANNEL_TYPES.map((type) => (
        <li key={type} className="bg-card">
          <button
            type="button"
            onClick={() => onPick(type)}
            className="flex size-full cursor-pointer items-start gap-3 p-4 text-left transition-colors hover:bg-hover"
          >
            <ChannelIcon type={type} className="mt-0.5 size-4" />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium text-ink">Add {CHANNEL_TYPE_LABELS[type]}</span>
              <span className="text-xs text-muted">{TARGET_FIELD[type].hint}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
