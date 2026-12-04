import { type ReactNode } from "react";
import {
  CheckPanel as BaseCheckPanel,
  CtaSheet as BaseCtaSheet,
  FaqList,
  FaqSheet as BaseFaqSheet,
  PageHero,
  Sheet as BaseSheet,
  type SheetProps,
  type Tone as PageTone,
} from "@/components/page";

/**
 * Adapter over `@/components/page` for the activity / jet ski / bridge pages. Same names and
 * signatures as before ("page" is the background tone, `next` may be "footer"); the
 * implementation lives in `components/page/`. Sheets here use `py-16 sm:py-24` inside a container,
 * FAQ cards do not send analytics events and have no staggered entrance.
 */

export {
  H2,
  H3,
  ON_NAVY_SOFT,
  PANEL_ON_NAVY,
  Rise,
  sentences,
  LeadText,
  Feature,
  FactStrip,
  HERO_SECONDARY,
  PILL_SECONDARY,
  PILL_ON_NAVY,
  NavyButton,
  LinkList,
} from "@/components/page";

export type Tone = "page" | "muted" | "navy";
export type NextTone = Tone | "footer";

const TO_PAGE: Record<NextTone, PageTone> = {
  page: "background",
  muted: "muted",
  navy: "navy",
  footer: "footer",
};

/** One sheet of the stack. `next` is the tone of whatever follows, so the rounded corner reveals it. */
export function Sheet({
  tone = "page",
  next = "page",
  ...rest
}: {
  tone?: Tone;
  next?: NextTone;
  containerClassName?: string;
  className?: string;
  children: ReactNode;
} & Omit<SheetProps, "tone" | "next" | "pad" | "contained">) {
  return <BaseSheet tone={TO_PAGE[tone]} next={TO_PAGE[next]} pad="lg" contained {...rest} />;
}

/** Panel of ruled rows with a small check (rows centred on the check). */
export function CheckPanel({ items, className }: { items: string[]; className?: string }) {
  return <BaseCheckPanel items={items} className={className} align="center" />;
}

/** Photo hero sheet. `media` is an <img> or <picture>; the h1 sits on it, centred. */
export function PhotoHero({
  media,
  title,
  subtitle,
  actions,
  facts,
  next = "page",
  minHeight = "sm:min-h-[80svh]",
  mediaClassName,
  extra,
}: {
  media: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  facts?: Array<string | undefined>;
  next?: NextTone;
  minHeight?: string;
  mediaClassName?: string;
  extra?: ReactNode;
}) {
  return (
    <PageHero
      variant="photo"
      mediaMode="layer"
      media={media}
      title={title}
      subtitle={subtitle}
      actions={actions}
      facts={facts}
      next={TO_PAGE[next]}
      minHeight={minHeight}
      mediaClassName={mediaClassName}
      extra={extra}
    />
  );
}

/** Centred closing band on navy: title, text and one or two actions. */
export function CtaSheet({
  title,
  text,
  actions,
  next = "page",
}: {
  title: ReactNode;
  text?: ReactNode;
  actions: ReactNode;
  next?: NextTone;
}) {
  return <BaseCtaSheet title={title} text={text} actions={actions} next={TO_PAGE[next]} pad="lg" />;
}

/** Folded FAQ cards (nothing open by default). */
export function FoldedFaq({
  idPrefix,
  items,
  className,
}: {
  idPrefix: string;
  items: Array<{ q: string; a: string }>;
  className?: string;
}) {
  return (
    <FaqList
      idPrefix={idPrefix}
      items={items.map(f => ({ question: f.q, answer: f.a }))}
      className={className}
      stagger={false}
      track={false}
    />
  );
}

/** FAQ sheet: cta-coloured aside with the title and the link to the full FAQ, folded cards beside it. */
export function FaqSheet({
  idPrefix,
  title,
  items,
  tone = "page",
  next = "page",
}: {
  idPrefix: string;
  title: ReactNode;
  items: Array<{ q: string; a: string }>;
  tone?: Tone;
  next?: NextTone;
}) {
  return (
    <BaseFaqSheet
      idPrefix={idPrefix}
      title={title}
      items={items.map(f => ({ question: f.q, answer: f.a }))}
      tone={TO_PAGE[tone]}
      next={TO_PAGE[next]}
      pad="lg"
      stagger={false}
      track={false}
    />
  );
}
