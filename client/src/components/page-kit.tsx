import { type ReactNode } from "react";
import {
  FaqSheet as BaseFaqSheet,
  PageHero,
  Sheet as BaseSheet,
  type SheetProps,
  type Tone as PageTone,
} from "@/components/page";

/**
 * Adapter over `@/components/page` for the stacked-sheet pages (categories, pricing, guarantees,
 * destinations, boat detail). Same names and signatures as before; the implementation lives in
 * `components/page/`. Sheets here use `py-14 sm:py-20` and bring their own container.
 */

export {
  EASE,
  H2,
  SHEET,
  NAVY,
  PANEL_ON_NAVY,
  MUTED_BG,
  TONE_BG,
  sentences,
  Rise,
  listVariants,
  itemVariants,
  CheckPanel,
  RuledPanel,
  PILL_LINK,
  FaqItem,
  LeadFacts,
  DefList,
  StepList,
  Callout,
  PhotoSheet,
} from "@/components/page";
export type { Tone } from "@/components/page";

/** One stacked sheet, `py-14 sm:py-20` (the canonical default is `lg`, this kit keeps `md`). */
export function Sheet(props: SheetProps) {
  return <BaseSheet pad="md" {...props} />;
}

/** FAQ sheet: cta aside with the title + folded cards (nothing open by default). */
export function FaqSheet({
  items,
  idPrefix,
  tone = "background",
  next = "background",
  title,
}: {
  items: Array<{ question: string; answer: string }>;
  idPrefix: string;
  tone?: PageTone;
  next?: PageTone;
  title?: string;
}) {
  return (
    <BaseFaqSheet
      items={items}
      idPrefix={idPrefix}
      tone={tone}
      next={next}
      title={title || undefined}
      pad="md"
    />
  );
}

/** Text-only hero on a navy sheet; `facts` render as one ruled strip (no loose pills). */
export function NavyHero({
  title,
  subtitle,
  facts = [],
  next = "background",
  children,
  titleId,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  facts?: string[];
  next?: PageTone;
  children?: ReactNode;
  titleId?: string;
}) {
  return (
    <PageHero
      variant="navy"
      size="display"
      title={title}
      titleId={titleId}
      subtitle={subtitle}
      facts={facts}
      next={next}
    >
      {children}
    </PageHero>
  );
}
