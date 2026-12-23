import { LuPause, LuPlay } from "react-icons/lu";

type StreamAxisProps = { isPaused: boolean; onToggle?: () => void; className?: string };

export function StreamAxis({ isPaused, onToggle, className = "" }: StreamAxisProps) {
  return (
    <div className={`grid border-t border-line text-xs text-subtle ${className}`}>
      <span className="flex items-center justify-between gap-2 border-r border-line px-4 py-2 sm:px-5">
        Live checks
        {onToggle && (
          <button
            type="button"
            aria-label={isPaused ? "Resume live checks" : "Pause live checks"}
            onClick={onToggle}
            className="-my-1 flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted hover:bg-hover hover:text-ink"
          >
            {isPaused ? <LuPlay className="size-3.5" /> : <LuPause className="size-3.5" />}
          </button>
        )}
      </span>
      <span className="flex items-center justify-between px-3 py-2">
        <span>60s ago</span>
        <span className="hidden sm:inline">Taller is slower</span>
        <span>{isPaused ? "Paused" : "Now"}</span>
      </span>
    </div>
  );
}
