import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  PageHero,
  PhotoBand as BasePhotoBand,
  Sheet as BaseSheet,
  type SheetProps,
  type Tone as PageTone,
} from "@/components/page";

/**
 * Adapter over `@/components/page` for the content pages (about, faq, gallery, blog, routes...).
 * Same names and signatures as before (`foot` is the footer tone, `tone`/`next` are required on
 * Sheet); the implementation lives in `components/page/`. Sheets here use `py-16 sm:py-24`.
 */

export {
  NAVY,
  NAVY_BG,
  MUTED_BG,
  H2,
  SHEET,
  ON_NAVY_SOFT as ON_NAVY_MUTED,
  Rise,
  splitSentences,
  Fold,
} from "@/components/page";

export type Tone = "background" | "muted" | "navy" | "foot";

const TO_PAGE: Record<Tone, PageTone> = {
  background: "background",
  muted: "muted",
  navy: "navy",
  foot: "footer",
};

/** One sheet. `tone` is its own colour, `next` the colour of whatever comes after it. */
export function Sheet({
  tone,
  next,
  className,
  children,
  ...rest
}: {
  tone: Tone;
  next: Tone;
  className?: string;
  children: ReactNode;
} & Omit<
  SheetProps,
  "tone" | "next" | "pad" | "contained" | "containerClassName" | "className" | "children"
>) {
  return (
    <BaseSheet
      tone={TO_PAGE[tone]}
      next={TO_PAGE[next]}
      pad="lg"
      className={cn((tone === "background" || tone === "muted") && "text-foreground", className)}
      {...rest}
    >
      {children}
    </BaseSheet>
  );
}

/** Page header: a navy sheet with the h1 (and optional subtitle / extra content). */
export function PageHeader({
  title,
  subtitle,
  next = "background",
  children,
  align = "center",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  next?: Tone;
  children?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <PageHero
      variant="navy"
      size="h1"
      as="header"
      title={title}
      subtitle={subtitle}
      next={TO_PAGE[next]}
      align={align}
    >
      {children}
    </PageHero>
  );
}

/** Full-width photo as its own sheet (replaces the edge-to-edge "photo break" strips). */
export function PhotoBand({
  tone = "background",
  next,
  ...rest
}: {
  src: string;
  webp?: string;
  alt: string;
  tone?: Tone;
  next: Tone;
}) {
  return <BasePhotoBand tone={TO_PAGE[tone]} next={TO_PAGE[next]} {...rest} />;
}
