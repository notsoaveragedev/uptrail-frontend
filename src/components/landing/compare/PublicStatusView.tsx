import { lazy, memo, Suspense, useMemo } from "react";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { showcaseSnapshot } from "@/lib/landing";
import { importWithReload } from "@/lib/lazyPage";
import type { ColorScheme } from "@/lib/statusTheme";

const StatusPageView = lazy(() =>
  importWithReload(() => import("@/components/public-status/StatusPageView")).then((module) => ({
    default: module.StatusPageView,
  })),
);

type PublicStatusViewProps = { scheme: ColorScheme; isMobile: boolean };

export const PublicStatusView = memo(function PublicStatusView({ scheme, isMobile }: PublicStatusViewProps) {
  const baseSnapshot = useMemo(() => showcaseSnapshot(), []);
  const snapshot = useMemo(
    () => baseSnapshot && { ...baseSnapshot, theme: { ...baseSnapshot.theme, mode: scheme } },
    [baseSnapshot, scheme],
  );

  if (!snapshot) return null;
  return (
    <Suspense fallback={<SkeletonBlock isInset className="h-164" />}>
      <StatusPageView snapshot={snapshot} isPreview viewport={isMobile ? "mobile" : "desktop"} />
    </Suspense>
  );
});
