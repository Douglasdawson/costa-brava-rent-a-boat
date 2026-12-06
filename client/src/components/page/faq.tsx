import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useTranslations } from "@/lib/translations";
import { cn } from "@/lib/utils";
import { trackFaqExpanded } from "@/utils/analytics";
import { H2, Sheet, itemVariants, listVariants, type SheetPad, type Tone } from "./primitives";

/**
 * Folded disclosure. Born closed; the answer stays in the DOM (hidden from view and AT) for SEO.
 * `flat` = a row inside a ruled panel, otherwise a card of its own.
 */
export function Fold({
  id,
  title,
  open,
  onToggle,
  flat = false,
  headingLevel = 3,
  testId,
  titleClassName,
  children,
}: {
  id: string;
  title: ReactNode;
  open: boolean;
  onToggle: () => void;
  flat?: boolean;
  headingLevel?: 2 | 3;
  testId?: string;
  /** Extra classes for the question text (e.g. a page can turn off balanced wrapping on phones). */
  titleClassName?: string;
  children: ReactNode;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div
      data-testid={testId}
      className={cn(
        "transition-colors duration-200 motion-reduce:transition-none",
        flat
          ? "border-b border-border last:border-b-0"
          : cn(
              "rounded-2xl border",
              open
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-card [@media(hover:hover)]:hover:border-foreground/25"
            )
      )}
    >
      <Heading>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          className={cn(
            "group flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta",
            flat ? "rounded-2xl sm:px-6" : "rounded-2xl"
          )}
        >
          <span
            className={cn(
              "flex-1 text-base font-semibold leading-snug text-foreground",
              titleClassName
            )}
          >
            {title}
          </span>
          <Plus
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-[transform,color] duration-300 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:text-foreground",
              open && "rotate-45"
            )}
            aria-hidden="true"
          />
        </button>
      </Heading>
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              "px-5 pb-5 text-base leading-relaxed text-muted-foreground text-pretty",
              flat && "sm:px-6",
              !open && "invisible"
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** One FAQ card: a `Fold` whose answer is a plain string (line breaks kept). */
export function FaqItem({
  id,
  question,
  answer,
  open,
  onToggle,
  titleClassName,
}: {
  id: string;
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
  titleClassName?: string;
}) {
  return (
    <Fold id={id} title={question} open={open} onToggle={onToggle} titleClassName={titleClassName}>
      <p className="whitespace-pre-line">{answer}</p>
    </Fold>
  );
}

/**
 * Folded FAQ cards (nothing open by default, one open at a time).
 * `stagger` = entrance by translate; `track` = send `trackFaqExpanded` when a card opens.
 */
export function FaqList({
  idPrefix,
  items,
  className,
  stagger = true,
  track = true,
  titleClassName,
}: {
  idPrefix: string;
  items: Array<{ question: string; answer: string }>;
  className?: string;
  stagger?: boolean;
  track?: boolean;
  titleClassName?: string;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const cards = items.map((f, i) => {
    const card = (
      <FaqItem
        key={stagger ? undefined : f.question}
        id={`${idPrefix}-${i}`}
        question={f.question}
        answer={f.answer}
        titleClassName={titleClassName}
        open={open === i}
        onToggle={() => {
          const next = open === i ? null : i;
          setOpen(next);
          if (track && next !== null) trackFaqExpanded(`${idPrefix}-${i}`);
        }}
      />
    );
    return stagger ? (
      <motion.div key={f.question} variants={itemVariants}>
        {card}
      </motion.div>
    ) : (
      card
    );
  });
  const cls = cn("flex flex-col gap-3 sm:gap-4", className);
  return stagger ? (
    <motion.div
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      className={cls}
    >
      {cards}
    </motion.div>
  ) : (
    <div className={cls}>{cards}</div>
  );
}

/** FAQ sheet: cta-coloured aside with the title and the link to the full FAQ, folded cards beside it. */
export function FaqSheet({
  items,
  idPrefix,
  title,
  tone = "background",
  next = "background",
  pad = "lg",
  stagger = true,
  track = true,
  ctaClassName,
  subtitleClassName,
  questionClassName,
  sheetClassName,
}: {
  items: Array<{ question: string; answer: string }>;
  idPrefix: string;
  /** Falls back to the shared "Preguntas frecuentes" string. */
  title?: ReactNode;
  tone?: Tone;
  next?: Tone;
  pad?: SheetPad;
  stagger?: boolean;
  track?: boolean;
  /** Extra classes for the "all questions" link (a page can tighten it on phones). */
  ctaClassName?: string;
  /** Extra classes for the line under the title and for each question. */
  subtitleClassName?: string;
  questionClassName?: string;
  /** Extra classes for the section itself (a page can round its bottom corners more on phones). */
  sheetClassName?: string;
}) {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  if (!items.length) return null;
  return (
    <Sheet
      tone={tone}
      next={next}
      pad={pad}
      contained
      className={sheetClassName}
      aria-labelledby={`${idPrefix}-title`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-10">
        <aside className="flex flex-col justify-between gap-10 rounded-2xl bg-cta p-7 text-primary-foreground dark:text-background sm:p-9 lg:sticky lg:top-[calc(var(--nav-height,5rem)+1rem)] lg:self-start">
          <div>
            <h2 id={`${idPrefix}-title`} className={H2}>
              {title ?? t.faqPreview?.title}
            </h2>
            {t.faqPreview?.subtitle && (
              <p
                className={cn(
                  "mt-4 max-w-md text-base leading-relaxed text-primary-foreground/85 text-pretty dark:text-background",
                  subtitleClassName
                )}
              >
                {t.faqPreview.subtitle}
              </p>
            )}
          </div>
          <a
            href={localizedPath("faq")}
            className={cn(
              "group inline-flex min-h-11 w-full items-center justify-between gap-4 rounded-full bg-background px-6 py-3.5 text-sm font-medium text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-cta motion-reduce:transition-none sm:w-auto sm:self-start [@media(hover:hover)]:hover:bg-background/90",
              ctaClassName
            )}
          >
            {t.faqPreview?.viewAll}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)]:group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </aside>
        <FaqList
          idPrefix={idPrefix}
          items={items}
          stagger={stagger}
          track={track}
          titleClassName={questionClassName}
        />
      </div>
    </Sheet>
  );
}
