import { StatusLink } from "./StatusLink";

export function StatusFooter({ isPreview }: { isPreview: boolean }) {
  return (
    <footer className="text-center text-xs text-muted">
      Powered by{" "}
      <StatusLink to="/" isPreview={isPreview}>
        Uptrail
      </StatusLink>
    </footer>
  );
}
