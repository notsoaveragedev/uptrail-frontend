import { Button, Drawer } from "antd";
import { useState } from "react";
import { LuMenu } from "react-icons/lu";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { LinkButton } from "@/components/ui/LinkButton";
import { NAV_LINKS } from "@/lib/landing";
import { StartButton } from "./StartButton";

export function LandingHeader({ isSignedIn }: { isSignedIn: boolean }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-canvas/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-360 items-center gap-10 px-5 sm:px-8 lg:h-19">
        <Link to="/" aria-label="Uptrail home" className="rounded-md">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-muted transition-colors hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {!isSignedIn && (
            <LinkButton to="/login" className="hidden sm:inline-flex">
              Log in
            </LinkButton>
          )}
          <StartButton isSignedIn={isSignedIn} isCompact />
          <Button
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            icon={<LuMenu className="size-4" />}
            onClick={() => setIsMenuOpen(true)}
            className="lg:hidden"
          />
        </div>
      </div>
      <Drawer
        title="Menu"
        placement="top"
        size="auto"
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        classNames={{ body: "p-0" }}
      >
        <nav aria-label="Mobile" className="flex flex-col divide-y divide-line px-4">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setIsMenuOpen(false)} className="py-3 text-md text-ink">
              {link.label}
            </a>
          ))}
          {!isSignedIn && (
            <Link to="/login" className="py-3 text-md text-ink">
              Log in
            </Link>
          )}
        </nav>
      </Drawer>
    </header>
  );
}
