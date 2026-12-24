import { Button } from "antd";
import type { ReactNode } from "react";
import type { OverallStatus, StatusPage } from "@/types/statusPage";
import { BadgeEmbed } from "./BadgeEmbed";
import { DomainSection } from "./DomainSection";

type PublishSectionProps = {
  page: StatusPage;
  status: OverallStatus;
  isPublished: boolean;
  isPublishing: boolean;
  onChange: (patch: Partial<StatusPage>) => void;
  onTogglePublish: () => void;
  onDelete: () => void;
};

export function PublishSection({
  page,
  status,
  isPublished,
  isPublishing,
  onChange,
  onTogglePublish,
  onDelete,
}: PublishSectionProps) {
  return (
    <div className="-mx-4 -my-4 divide-y divide-line">
      <Block>
        <DomainSection domain={page.customDomain} onChange={(customDomain) => onChange({ customDomain })} />
      </Block>
      <Block>
        <BadgeEmbed slug={page.slug} title={page.title} status={status} />
      </Block>
      {isPublished && (
        <ActionBlock title="Unpublish" description="Visitors get a 404 until you publish again.">
          <Button loading={isPublishing} onClick={onTogglePublish}>
            Unpublish
          </Button>
        </ActionBlock>
      )}
      <ActionBlock title="Delete page" description="Removes the page, its settings and its subscribers.">
        <Button danger onClick={onDelete}>
          Delete
        </Button>
      </ActionBlock>
    </div>
  );
}

function Block({ children }: { children: ReactNode }) {
  return <section className="p-4">{children}</section>;
}

type ActionBlockProps = { title: string; description: string; children: ReactNode };

function ActionBlock({ title, description, children }: ActionBlockProps) {
  return (
    <section className="flex items-center justify-between gap-4 p-4">
      <span className="flex flex-col gap-0.5">
        <span className="font-medium">{title}</span>
        <span className="text-muted">{description}</span>
      </span>
      {children}
    </section>
  );
}
