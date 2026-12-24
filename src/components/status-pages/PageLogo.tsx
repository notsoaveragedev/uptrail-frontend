import { initials } from "@/lib/people";
import { readableOn } from "@/lib/statusTheme";

type PageLogoProps = {
  title: string;
  logoUrl: string | null;
  color: string;
};

export function PageLogo({ title, logoUrl, color }: PageLogoProps) {
  if (logoUrl) return <img src={logoUrl} alt="" className="size-8 shrink-0 rounded-md object-contain" />;

  return (
    <span
      aria-hidden
      style={{ backgroundColor: color, color: readableOn(color) }}
      className="flex size-8 shrink-0 items-center justify-center rounded-md text-xs font-medium"
    >
      {initials(title)}
    </span>
  );
}
