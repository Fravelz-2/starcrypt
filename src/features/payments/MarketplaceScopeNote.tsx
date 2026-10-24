import {
  MARKETPLACE_SCOPE_NOTE,
  MARKETPLACE_SCOPE_SHORT,
  MARKETPLACE_SCOPE_TITLE,
} from "@/content/marketplace-scope";

type MarketplaceScopeNoteProps = {
  id?: string;
  compact?: boolean;
};

export function MarketplaceScopeNote({
  id = "marketplace-scope-note",
  compact = false,
}: MarketplaceScopeNoteProps) {
  return (
    <aside
      id={id}
      className="rounded-lg border border-sc-border bg-sc-bg-elevated px-4 py-3 text-sm text-sc-text-muted"
    >
      <p className="font-medium text-sc-text">{MARKETPLACE_SCOPE_TITLE}</p>
      <p className="mt-1">
        {compact ? MARKETPLACE_SCOPE_SHORT : MARKETPLACE_SCOPE_NOTE}
      </p>
    </aside>
  );
}
