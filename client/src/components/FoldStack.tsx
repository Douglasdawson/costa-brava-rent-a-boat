import { useState, type ReactNode } from "react";
import { Fold, Rise, Sheet, type SheetPad, type Tone } from "@/components/page";
import { cn } from "@/lib/utils";

export interface FoldStackItem {
  id: string;
  /** The section's own h2 text (the heading it had before it was folded). */
  title: ReactNode;
  /** What used to be the body of the section; stays in the DOM while folded. */
  content: ReactNode;
}

/**
 * Long informative sections folded into one stack of cards: nothing is open by default, one open at
 * a time, and the text stays in the DOM (hidden from view and assistive tech) for SEO.
 */
export function FoldStack({
  idPrefix,
  items,
  className,
}: {
  idPrefix: string;
  items: FoldStackItem[];
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className={cn("flex flex-col gap-3 sm:gap-4", className)}>
      {items.map((item, i) => (
        <Fold
          key={item.id}
          id={`${idPrefix}-${item.id}`}
          title={item.title}
          headingLevel={2}
          open={open === i}
          onToggle={() => setOpen(open === i ? null : i)}
        >
          {item.content}
        </Fold>
      ))}
    </div>
  );
}

/** A sheet that holds one `FoldStack` (the folded body of a page between its offer and its FAQ). */
export function FoldSheet({
  idPrefix,
  items,
  label,
  tone = "muted",
  next = "background",
  pad = "lg",
}: {
  idPrefix: string;
  items: FoldStackItem[];
  label?: string;
  tone?: Tone;
  next?: Tone;
  pad?: SheetPad;
}) {
  return (
    <Sheet tone={tone} next={next} pad={pad} contained aria-label={label}>
      <Rise className="mx-auto max-w-3xl">
        <FoldStack idPrefix={idPrefix} items={items} />
      </Rise>
    </Sheet>
  );
}
