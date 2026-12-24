import { Button, ColorPicker } from "antd";
import { useId, useState, type ReactNode } from "react";
import { CustomInput } from "@/components/ui/CustomInput";
import { formatRatio, type ContrastCheck } from "@/lib/statusPages";
import { isHexColor } from "@/lib/statusTheme";

type ColorRowProps = {
  label: string;
  value: string;
  presets: string[];
  check?: ContrastCheck;
  hint?: ReactNode;
  onChange: (color: string) => void;
};

function isFullHex(color: string) {
  return color.length === 7 && color.startsWith("#") && isHexColor(color);
}

export function ColorRow({ label, value, presets, check, hint, onChange }: ColorRowProps) {
  const id = useId();
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value);
  }

  function changeText(next: string) {
    setText(next);
    if (isFullHex(next)) onChange(next.toUpperCase());
  }

  return (
    <div className="flex flex-col gap-2 px-3 py-2.5">
      <div className="flex items-center gap-3">
        <ColorPicker
          value={value}
          disabledAlpha
          presets={[{ label: "Presets", colors: presets, defaultOpen: true }]}
          onChange={(color) => onChange(color.toHexString().toUpperCase())}
          aria-label={`Pick ${label.toLowerCase()} colour`}
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <label htmlFor={id} className="font-medium text-ink">
            {label}
          </label>
          <span className="text-xs text-muted">
            {check ? `${formatRatio(check.ratio)} contrast${check.isFailing ? "" : ", readable"}` : hint}
          </span>
        </span>
        <span className="w-24">
          <CustomInput
            id={id}
            size="middle"
            value={text}
            maxLength={7}
            spellCheck={false}
            onChange={(event) => changeText(event.target.value)}
            onBlur={() => setText(value)}
            className="font-mono"
          />
        </span>
      </div>
      {text !== value && !isFullHex(text) && (
        <p role="alert" className="text-xs text-down">
          Use a hex colour like #1F2937.
        </p>
      )}
      {check?.isFailing && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-down">Hard to read, so visitors see the default.</span>
          <Button size="small" onClick={() => onChange(check.suggestion)}>
            <span aria-hidden className="size-3 rounded-xs" style={{ backgroundColor: check.suggestion }} />
            Use {check.suggestion}
          </Button>
        </div>
      )}
    </div>
  );
}
