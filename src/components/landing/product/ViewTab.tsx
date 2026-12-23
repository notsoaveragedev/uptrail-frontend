type ViewTabProps = {
  id: string;
  panelId: string;
  title: string;
  body: string;
  isSelected: boolean;
  onSelect: () => void;
};

export function ViewTab({ id, panelId, title, body, isSelected, onSelect }: ViewTabProps) {
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-controls={panelId}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      onClick={onSelect}
      className={`block w-full cursor-pointer border-l py-2.5 pl-5 text-left transition-colors ${
        isSelected ? "border-accent text-ink" : "border-line text-subtle hover:text-ink"
      }`}
    >
      <span className="block text-body lg:text-lead">{title}</span>
      <span className="block text-sm text-muted">{body}</span>
    </button>
  );
}
