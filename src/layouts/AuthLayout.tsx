import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Link, Outlet, useLocation } from "react-router";
import "@/components/auth/auth.css";
import { AuthTraceContext } from "@/components/auth/trace/AuthTraceContext";
import { TracePanel } from "@/components/auth/trace/TracePanel";
import "@/components/landing/landing.css";
import { SystemStatusLine } from "@/components/layout/SystemStatusLine";
import { Logo } from "@/components/Logo";
import { LinkButton } from "@/components/ui/LinkButton";
import { getTraceMode, toTraceValue, type AuthTrace } from "@/lib/authTrace";
import { LandingTheme } from "@/theme/LandingTheme";

type TraceState = { trace: AuthTrace; values: Record<string, string> };

const INITIAL_STATE: TraceState = { trace: { flow: "login", phase: "idle" }, values: {} };

export function AuthLayout() {
  const [{ trace, values }, setState] = useState(INITIAL_STATE);
  const mode = getTraceMode(trace.phase, Object.values(values).some(Boolean));

  const report = useCallback((next: AuthTrace) => {
    setState((current) => ({ trace: next, values: next.flow === current.trace.flow ? current.values : {} }));
  }, []);

  const setValue = useCallback((name: string, value: string) => {
    setState((current) => ({ ...current, values: { ...current.values, [name]: toTraceValue(name, value) } }));
  }, []);

  const actions = useMemo(() => ({ report, setValue }), [report, setValue]);

  function mirrorInput(event: FormEvent) {
    const { name, value, type } = event.target as HTMLInputElement;
    if (name && type !== "checkbox") setValue(name, value);
  }

  return (
    <LandingTheme>
      <div
        data-page="auth"
        className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] bg-canvas font-sans text-ink xl:grid-cols-[2fr_3fr]"
      >
        <header className="flex h-14 items-center justify-between border-b border-line px-5 sm:px-8 lg:h-19 xl:col-span-2">
          <Link to="/" aria-label="Uptrail home" className="rounded-md">
            <Logo />
          </Link>
          <AccountSwitch />
        </header>

        <main
          className="auth-form relative isolate flex justify-center overflow-hidden px-5 pt-10 pb-16 sm:px-8 lg:pt-[13vh]"
          onInput={mirrorInput}
        >
          <div aria-hidden className="sky-wash xl:hidden" />
          <div className="w-full max-w-sm">
            <AuthTraceContext value={actions}>
              <Outlet />
            </AuthTraceContext>
          </div>
        </main>

        <TracePanel trace={trace} mode={mode} values={values} />

        <footer className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 text-xs text-subtle sm:px-8 xl:col-span-2">
          <SystemStatusLine />
          <p>© {new Date().getFullYear()} Uptrail</p>
        </footer>
      </div>
    </LandingTheme>
  );
}

function AccountSwitch() {
  const { pathname } = useLocation();
  const isSignup = pathname === "/signup";
  if (pathname.startsWith("/account/")) return null;

  return (
    <p className="flex items-center gap-3 text-muted">
      <span className="hidden sm:inline">{isSignup ? "Have an account?" : "New to Uptrail?"}</span>
      <LinkButton to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</LinkButton>
    </p>
  );
}
