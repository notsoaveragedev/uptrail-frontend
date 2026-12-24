import { LuGlobe, LuPencilLine } from "react-icons/lu";

export function PublishedLabel({ isPublished }: { isPublished: boolean }) {
  const Icon = isPublished ? LuGlobe : LuPencilLine;
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap ${isPublished ? "text-ink" : "text-muted"}`}>
      <Icon aria-hidden className="size-3.5 text-muted" />
      {isPublished ? "Published" : "Draft"}
    </span>
  );
}
