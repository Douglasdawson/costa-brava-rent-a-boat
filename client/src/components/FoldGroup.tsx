import { useState, type ReactNode } from "react";
import { Fold } from "@/components/page";
import { cn } from "@/lib/utils";

/**
 * Stack of folded sections (nothing open by default, one open at a time) for secondary detail
 * that must stay in the DOM: the content is rendered, just collapsed. Same cards as the FAQ.
 */
export function FoldGroup({
  idPrefix,
  items,
  className,
  headingLevel = 2,
}: {
  idPrefix: string;
  items: Array<{ title: ReactNode; content: ReactNode }>;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className={cn("flex flex-col gap-3 sm:gap-4", className)}>
      {items.map((item, i) => (
        <Fold
          key={i}
          id={`${idPrefix}-${i}`}
          title={item.title}
          headingLevel={headingLevel}
          open={open === i}
          onToggle={() => setOpen(open === i ? null : i)}
        >
          {item.content}
        </Fold>
      ))}
    </div>
  );
}
