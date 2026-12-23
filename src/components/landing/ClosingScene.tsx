import { useId } from "react";
import { LinkButton } from "@/components/ui/LinkButton";
import { StartButton } from "./StartButton";

export function ClosingScene({ isSignedIn }: { isSignedIn: boolean }) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate flex min-h-88 flex-col items-center justify-center gap-9 overflow-hidden border-b border-line px-5 text-center lg:min-h-104"
    >
      <div aria-hidden className="sky-wash" />
      <h2 id={titleId} className="display text-headline-sm lg:text-headline">
        Add your first monitor in two minutes
      </h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <StartButton isSignedIn={isSignedIn} />
        {!isSignedIn && (
          <LinkButton size="large" shape="round" to="/login">
            Log in
          </LinkButton>
        )}
      </div>
    </section>
  );
}
