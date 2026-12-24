import { useQuery } from "@tanstack/react-query";
import { Dropdown, Tabs } from "antd";
import { LuArrowLeft, LuLogOut } from "react-icons/lu";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { accountOrganizationsQuery, accountQuery, securityQuery } from "@/api/account";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useRouteFocus } from "@/hooks/useRouteFocus";
import { useLogOut } from "@/hooks/useLogOut";
import { needsSecurityAttention } from "@/lib/account";
import { ACCOUNT_NAV } from "@/lib/accountNav";
import { plural } from "@/lib/format";
import { hasOrganization, lastOrg } from "@/lib/currentOrg";
import { ONBOARDING_PATH, paths } from "@/lib/paths";
import type { Account } from "@/types/account";

export function AccountLayout() {
  return hasOrganization() ? <AccountShell /> : <Navigate to={ONBOARDING_PATH} replace />;
}

function AccountShell() {
  const org = lastOrg();
  const { data: account } = useQuery(accountQuery);
  const { data: security } = useQuery(securityQuery);
  const { data: organizations } = useQuery(accountOrganizationsQuery);

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const activeTab = ACCOUNT_NAV.find((item) => pathname.includes(`/account/${item.key}`));
  const isAtRisk = security !== undefined && needsSecurityAttention(security);

  useRouteFocus();

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-4 lg:px-8">
        <Link
          to={paths.overview(org.slug)}
          aria-label={`${org.name} overview`}
          className="shrink-0 rounded-md max-sm:hidden"
        >
          <Logo />
        </Link>
        <Link to={paths.overview(org.slug)} className="flex min-w-0 items-center gap-1.5 text-muted hover:text-ink">
          <LuArrowLeft aria-hidden className="size-4 shrink-0" />
          <span className="truncate">Back to {org.name}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <AccountMenu account={account} />
        </div>
      </header>
      <main className="relative flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 lg:px-8">
          <PageHeader
            title="Account"
            meta={
              account &&
              security &&
              organizations && (
                <MetaList>
                  <span className="text-ink">{account.name}</span>
                  <span>{account.email}</span>
                  <span className={security.twoFactorEnabledAt ? "" : "text-degraded"}>
                    2FA {security.twoFactorEnabledAt ? "on" : "off"}
                  </span>
                  <span>{plural(organizations.length, "organization")}</span>
                </MetaList>
              )
            }
          />
          <Tabs
            activeKey={activeTab?.key}
            onChange={(key) => navigate(paths.account(key))}
            items={ACCOUNT_NAV.map(({ key, label }) => ({
              key,
              label: key === "security" && isAtRisk ? <AttentionLabel label={label} /> : label,
            }))}
            className="-mb-4"
          />
          <SectionErrorBoundary key={pathname}>
            <Outlet />
          </SectionErrorBoundary>
        </div>
      </main>
    </div>
  );
}

function AttentionLabel({ label }: { label: string }) {
  return (
    <span title="2FA is off or backup codes are running low" className="flex items-center gap-1.5">
      {label}
      <span aria-hidden className="size-1.5 rounded-full bg-degraded" />
      <span className="sr-only">Needs attention</span>
    </span>
  );
}

function AccountMenu({ account }: { account: Account | undefined }) {
  const logOut = useLogOut();

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      menu={{ items: [{ key: "logout", icon: <LuLogOut />, label: "Log out", danger: true, onClick: logOut }] }}
    >
      <button type="button" aria-label="Account menu" className="cursor-pointer rounded-full">
        <PersonAvatar name={account?.name ?? null} src={account?.avatarUrl} size="default" hasTooltip={false} />
      </button>
    </Dropdown>
  );
}

export function AccountIndexRedirect() {
  return <Navigate to={paths.account()} replace />;
}
