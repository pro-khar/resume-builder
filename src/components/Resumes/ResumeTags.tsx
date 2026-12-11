import { useState } from "react";
import { Plus, X } from "lucide-react";

const MAX_TAG_LENGTH = 24;

// Picked by hashing the tag's text, so a tag keeps the same color on every
// card it appears on — "Frontend" reads as the same label everywhere.
const TAG_COLORS = [
  "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
  "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30",
  "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
];

function tagColor(tag: string): string {
  let hash = 0;
  for (const ch of tag.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

function normalizeTag(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);
}

// Tags on one dashboard card. Edits are reported whole (the new list) through
// onChange; the caller owns saving them. Clicks and keys are kept inside so
// they don't reach the card's own "open in editor" handlers.
export default function ResumeTags({
  tags,
  suggestionsListId,
  onChange,
}: {
  tags: string[];
  suggestionsListId: string;
  onChange: (tags: string[]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const commit = () => {
    const tag = normalizeTag(draft);
    setDraft("");
    if (!tag) return;
    if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    onChange([...tags, tag]);
  };

  return (
    <div
      className="flex flex-wrap items-center gap-1 min-h-5"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className={`inline-flex items-center gap-0.5 h-5 pl-1.5 pr-0.5 rounded border text-[10.5px] font-medium leading-none max-w-full ${tagColor(tag)}`}
        >
          <span className="truncate">{tag}</span>
          <button
            type="button"
            title={`Remove "${tag}"`}
            onClick={() => onChange(tags.filter((t) => t !== tag))}
            className="flex-none rounded-sm p-px opacity-0 group-hover:opacity-70 hover:!opacity-100 focus-visible:opacity-100 transition-opacity"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </span>
      ))}

      {adding ? (
        <input
          aria-label="New tag"
          autoFocus
          value={draft}
          maxLength={MAX_TAG_LENGTH}
          list={suggestionsListId}
          placeholder="Tag name"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            } else if (e.key === "Escape") {
              setDraft("");
              setAdding(false);
            }
          }}
          onBlur={() => {
            commit();
            setAdding(false);
          }}
          className="h-5 w-24 rounded border border-border bg-background px-1.5 text-[11px] text-foreground outline-none focus:border-foreground/40"
        />
      ) : (
        <button
          type="button"
          title="Add a tag"
          onClick={() => setAdding(true)}
          className={`inline-flex items-center gap-0.5 h-5 px-1.5 rounded border border-dashed border-border text-[10.5px] text-muted-foreground hover:text-foreground hover:border-foreground/40 focus-visible:opacity-100 transition ${
            tags.length > 0 ? "opacity-0 group-hover:opacity-100" : ""
          }`}
        >
          <Plus className="w-2.5 h-2.5" />
          {tags.length === 0 && "Add tag"}
        </button>
      )}
    </div>
  );
}
