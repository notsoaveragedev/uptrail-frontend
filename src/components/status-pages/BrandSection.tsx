import { Input, Segmented } from "antd";
import { useId } from "react";
import { CustomInput } from "@/components/ui/CustomInput";
import { FieldShell } from "@/components/ui/FieldShell";
import { COLOR_PRESETS, contrastChecks, MODE_OPTIONS, modeHint } from "@/lib/statusPages";
import type { StatusPage, StatusTheme } from "@/types/statusPage";
import { ColorRow } from "./ColorRow";
import { LogoUpload } from "./LogoUpload";

type BrandSectionProps = {
  page: StatusPage;
  onChange: (patch: Partial<StatusPage>) => void;
};

export function BrandSection({ page, onChange }: BrandSectionProps) {
  const ids = { description: useId(), mode: useId() };
  const { theme } = page;
  const [textCheck, primaryCheck] = contrastChecks(theme);

  function changeTheme(patch: Partial<StatusTheme>) {
    onChange({ theme: { ...theme, ...patch } });
  }

  return (
    <div className="flex flex-col gap-4">
      <CustomInput
        label="Title"
        size="middle"
        value={page.title}
        maxLength={60}
        onChange={(event) => onChange({ title: event.target.value })}
        error={page.title.trim() ? null : "Give the page a title."}
      />
      <FieldShell label="Description" htmlFor={ids.description}>
        <Input.TextArea
          id={ids.description}
          value={page.description}
          maxLength={160}
          autoSize={{ minRows: 2, maxRows: 4 }}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </FieldShell>
      <FieldShell label="Logo">
        <LogoUpload
          title={page.title}
          logoUrl={page.logoUrl}
          color={theme.primary}
          onChange={(logoUrl) => onChange({ logoUrl })}
        />
      </FieldShell>
      <FieldShell label="Colours">
        <div className="divide-y divide-line rounded-md border border-line">
          <ColorRow
            label="Background"
            value={theme.background}
            presets={COLOR_PRESETS.background}
            hint="Lines and greys follow it"
            onChange={(background) => changeTheme({ background })}
          />
          <ColorRow
            label="Text"
            value={theme.text}
            presets={COLOR_PRESETS.text}
            check={textCheck}
            onChange={(text) => changeTheme({ text })}
          />
          <ColorRow
            label="Primary"
            value={theme.primary}
            presets={COLOR_PRESETS.primary}
            check={primaryCheck}
            onChange={(primary) => changeTheme({ primary })}
          />
        </div>
      </FieldShell>
      <FieldShell label="Mode" labelId={ids.mode} hint={modeHint(theme)}>
        <Segmented<StatusTheme["mode"]>
          block
          aria-labelledby={ids.mode}
          value={theme.mode}
          onChange={(mode) => changeTheme({ mode })}
          options={MODE_OPTIONS}
        />
      </FieldShell>
    </div>
  );
}
