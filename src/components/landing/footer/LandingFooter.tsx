import type { ReactNode } from "react";
import { LuArrowUp } from "react-icons/lu";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { StatusDot } from "@/components/ui/StatusDot";
import { FOOTER_COLUMNS, SHOWCASE_SLUG, STATUS_EXAMPLES } from "@/lib/landing";
import { paths } from "@/lib/paths";
import { DEFAULT_APP_PATH } from "@/lib/safeRedirect";
import { DotWordmark } from "./DotWordmark";

export function LandingFooter({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <footer className="overflow-hidden bg-linear-to-b from-canvas from-40% to-[#dff2fb]">
      <div className="mx-auto max-w-360">
        <div className="grid grid-cols-2 lg:grid-cols-[1.7fr_repeat(4,1fr)] lg:divide-x lg:divide-line">
          <div className="col-span-2 flex flex-col items-start gap-5 px-5 py-12 sm:px-8 lg:col-span-1 lg:py-16 xl:pl-22">
            <Logo />
            <p className="max-w-60 text-body text-pretty text-muted">Know what broke before your users tell you.</p>
            <Link
              to={paths.publicStatus(SHOWCASE_SLUG)}
              className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-ink transition-colors hover:border-line-strong hover:text-ink"
            >
              <StatusDot className="size-2 text-up" />
              See a live status page
            </Link>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <FooterColumn key={column.title} title={column.title}>
              {column.links.map((link) => (
                <a key={link.label} href={link.href} className={LINK_CLASS}>
                  {link.label}
                </a>
              ))}
            </FooterColumn>
          ))}
          <FooterColumn title="Example pages">
            {STATUS_EXAMPLES.map((slug) => (
              <Link key={slug} to={paths.publicStatus(slug)} className={LINK_CLASS}>
                {slug}
              </Link>
            ))}
          </FooterColumn>
          <FooterColumn title="Account">
            {isSignedIn ? (
              <Link to={DEFAULT_APP_PATH} className={LINK_CLASS}>
                Open app
              </Link>
            ) : (
              <>
                <Link to="/login" className={LINK_CLASS}>
                  Log in
                </Link>
                <Link to="/signup" className={LINK_CLASS}>
                  Sign up
                </Link>
              </>
            )}
          </FooterColumn>
        </div>
        <div className="flex h-16 items-center justify-between border-y border-line px-5 text-muted sm:px-8 xl:px-22">
          <span>© {new Date().getFullYear()} Uptrail</span>
          <a href="#main" className={`flex items-center gap-1.5 ${LINK_CLASS}`}>
            Back to top
            <LuArrowUp aria-hidden className="size-3.5" />
          </a>
        </div>
        <div className="px-5 pt-12 sm:px-8 lg:pt-20 xl:px-22">
          <div className="-mb-[4%]">
            <DotWordmark text="uptrail" />
          </div>
        </div>
      </div>
    </footer>
  );
}

const LINK_CLASS = "text-muted transition-colors hover:text-ink";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 px-5 py-10 max-lg:border-t max-lg:border-line max-lg:odd:border-l sm:px-8 lg:py-16">
      <h2 className="mb-1.5 text-sm font-medium text-ink">{title}</h2>
      {children}
    </div>
  );
}
