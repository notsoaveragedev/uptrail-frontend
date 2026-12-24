import { LuExternalLink } from "react-icons/lu";
import { useParams } from "react-router";
import { PermissionLink } from "@/components/rbac/PermissionLink";
import { paths } from "@/lib/paths";
import { pageAddress } from "@/lib/statusPages";
import type { StatusPage } from "@/types/statusPage";
import { PageLogo } from "./PageLogo";

export function PageTitle({ page }: { page: StatusPage }) {
  const { orgSlug = "" } = useParams();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <PageLogo title={page.title} logoUrl={page.logoUrl} color={page.theme.primary} />
      <div className="flex min-w-0 flex-col">
        <PermissionLink
          permission="statuspage:edit"
          to={paths.statusPageEdit(orgSlug, page.id)}
          className="truncate font-medium text-ink hover:text-ink hover:underline"
        >
          {page.title}
        </PermissionLink>
        {page.published ? (
          <a
            href={paths.publicStatus(page.slug)}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit max-w-full items-center gap-1.5 text-muted hover:text-ink hover:underline"
          >
            <span className="truncate">{pageAddress(page)}</span>
            <LuExternalLink aria-label="Opens in a new tab" className="size-3 shrink-0" />
          </a>
        ) : (
          <span className="text-muted">Not visible yet</span>
        )}
      </div>
    </div>
  );
}
