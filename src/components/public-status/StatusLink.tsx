import type { ReactNode } from "react";
import { Link } from "react-router";

type StatusLinkProps = {
  to: string;
  isPreview?: boolean;
  className?: string;
  children: ReactNode;
};

export function StatusLink({ to, isPreview = false, className = "", children }: StatusLinkProps) {
  const classes = `underline-offset-2 hover:underline ${className || "text-accent hover:text-accent"}`;
  if (isPreview) {
    return (
      <a href={to} onClick={(event) => event.preventDefault()} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  );
}
