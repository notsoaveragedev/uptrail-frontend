import { LinkButton } from "@/components/ui/LinkButton";
import { DEFAULT_APP_PATH } from "@/lib/safeRedirect";

const LABELS = {
  signedIn: { full: "Open your dashboard", compact: "Open app" },
  signedOut: { full: "Start monitoring free", compact: "Start free" },
};

const COMPACT_STYLE = { color: "default", variant: "solid" } as const;
const FULL_STYLE = { type: "primary", size: "large", shape: "round" } as const;

type StartButtonProps = {
  isSignedIn: boolean;
  isCompact?: boolean;
};

export function StartButton({ isSignedIn, isCompact = false }: StartButtonProps) {
  const label = LABELS[isSignedIn ? "signedIn" : "signedOut"][isCompact ? "compact" : "full"];

  return (
    <LinkButton {...(isCompact ? COMPACT_STYLE : FULL_STYLE)} to={isSignedIn ? DEFAULT_APP_PATH : "/signup"}>
      {label}
    </LinkButton>
  );
}
