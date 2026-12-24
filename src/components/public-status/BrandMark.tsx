import { PageLogo } from "@/components/status-pages/PageLogo";

export function BrandMark({ title, logoUrl, color }: { title: string; logoUrl: string | null; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <PageLogo title={title} logoUrl={logoUrl} color={color} />
      <span className="text-md font-medium tracking-tight">{title}</span>
    </div>
  );
}
