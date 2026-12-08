import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CalendarClock, CalendarDays, Sun, Users, type LucideIcon } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import {
  BOAT_CLUB_FEATURE_KINDS,
  BOAT_CLUB_MONTHLY_EUR,
  BOAT_CLUB_OFFSEASON_MONTHLY_EUR,
  BOAT_CLUB_OFFSEASON_MONTHS,
  BOAT_CLUB_SEASON_MONTHS,
  boatClubSeasonTotals,
  type BoatClubFeatureKind,
} from "@shared/boatClubPricing";

interface Plan {
  name: string;
  price: string;
  per: string;
  summary: string;
  features: string[];
}

interface OffSeasonCopy extends Plan {
  /** "{total}" = season total */
  totalLine: string;
  note: string;
}

interface PricingCopy {
  payLabel: string;
  payMonthly: string;
  payUpfront: string;
  /** "{months} cuotas ...: {total}" */
  monthlyLine: string;
  /** "Por temporada, en un solo pago. Mes a mes serian {total}" */
  upfrontLine: string;
  groupOutings: string;
  groupPerks: string;
}

type Mode = "monthly" | "upfront";

interface Tab extends Plan {
  /** One kind per `features` line; picks its icon (see BOAT_CLUB_FEATURE_KINDS). */
  kinds: ReadonlyArray<BoatClubFeatureKind>;
  monthlyLine: string;
  note?: string;
  /** null = the plan has no one-off payment (Primavera y Otoño). */
  upfront: { price: string; line: string } | null;
}

export function eur(lang: string, amount: number) {
  // "always": a 4-digit total reads 1.260 (not 1260) in every locale; the DOM lib types lag behind.
  return new Intl.NumberFormat(lang, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always",
  } as Intl.NumberFormatOptions).format(amount);
}

interface PlansComparisonProps {
  plans: Plan[];
  offSeason: OffSeasonCopy;
  copy: PricingCopy;
  lang: string;
  /** Accessible name of the plan tablist. */
  label: string;
  cta: string;
  onCta: () => void;
  footnote: string;
}

const CARD =
  "flex min-h-[4.25rem] flex-1 flex-col justify-center rounded-[1.375rem] px-3.5 py-2.5 text-start transition-colors";
const CARD_ON =
  "bg-gradient-to-b from-white/[0.04] to-white/[0.12] ring-2 ring-inset ring-primary-foreground dark:ring-foreground";
const CARD_OFF = "ring-1 ring-inset ring-white/25 hover:ring-white/50";
const FEATURE_ICONS: Record<BoatClubFeatureKind, LucideIcon> = {
  weekday: CalendarDays,
  weekend: Sun,
  advance: CalendarClock,
  partner: Users,
};

/** Which heading a feature sits under: what you can sail, or what comes with it. */
const FEATURE_GROUP: Record<BoatClubFeatureKind, "groupOutings" | "groupPerks"> = {
  weekday: "groupOutings",
  weekend: "groupOutings",
  advance: "groupPerks",
  partner: "groupPerks",
};

const MUTED = "text-primary-foreground/75 dark:text-foreground/75";

/**
 * A one-line caption that always stays on one line: when the translation is wider than its box the
 * font shrinks to fit (never below 10px; past that it ends in an ellipsis rather than wrapping).
 */
function FitLine({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;
    const fit = () => {
      lastWidth = el.clientWidth;
      el.style.fontSize = "";
      const base = parseFloat(getComputedStyle(el).fontSize);
      const over = el.scrollWidth / el.clientWidth;
      if (over > 1) el.style.fontSize = `${Math.max(base / over, 10)}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => el.clientWidth !== lastWidth && fit());
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);
  return (
    <p
      ref={ref}
      aria-live="polite"
      className={`overflow-hidden text-ellipsis whitespace-nowrap text-center text-xs ${className ?? ""}`}
    >
      {text}
    </p>
  );
}

/** "Pago único (-10 %)" -> ["Pago único", "(-10 %)"] so the saving can be highlighted; any other label stays whole. */
function splitSaving(label: string): [string, string | null] {
  const m = label.match(/^(.*?)\s*(\([^)]*%[^)]*\))$/);
  return m ? [m[1], m[2]] : [label, null];
}

/**
 * One navy panel for every plan: a tab per plan (the pill slides between them), what the selected plan
 * includes on the left, and the purchase on the right (monthly vs one-off price, CTA, small print).
 * All tabpanels stay in the DOM (hidden), so every plan's copy is still there for crawlers.
 */
export function PlansComparison({
  plans,
  offSeason,
  copy,
  lang,
  label,
  cta,
  onCta,
  footnote,
}: PlansComparisonProps) {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<Mode>("monthly");
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  /** True while a tab click is animating the track, so the scroll handler doesn't fight it. */
  const driving = useRef<number | null>(null);
  const activeRef = useRef(0);

  const tabs: Tab[] = [
    ...plans.map((plan, i) => {
      const { monthlyTotal, upfrontTotal } = boatClubSeasonTotals(BOAT_CLUB_MONTHLY_EUR[i]);
      return {
        ...plan,
        kinds: BOAT_CLUB_FEATURE_KINDS[i],
        monthlyLine: copy.monthlyLine
          .replace("{months}", String(BOAT_CLUB_SEASON_MONTHS))
          .replace("{total}", eur(lang, monthlyTotal)),
        upfront: {
          price: eur(lang, upfrontTotal),
          line: copy.upfrontLine.replace("{total}", eur(lang, monthlyTotal)),
        },
      };
    }),
    {
      ...offSeason,
      kinds: BOAT_CLUB_FEATURE_KINDS[plans.length],
      monthlyLine: offSeason.totalLine.replace(
        "{total}",
        eur(lang, BOAT_CLUB_OFFSEASON_MONTHLY_EUR * BOAT_CLUB_OFFSEASON_MONTHS)
      ),
      note: offSeason.note,
      upfront: null,
    },
  ];
  activeRef.current = active;
  const tab = tabs[active];
  const [upfrontLabel, upfrontSaving] = splitSaving(copy.payUpfront);
  const upfront = tab.upfront !== null && mode === "upfront";

  const measure = useCallback(() => {
    const el = tabRefs.current[active];
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active]);

  useLayoutEffect(() => {
    measure();
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [measure]);

  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scrolls only the tab row (never the page) so the active tab stays visible on a phone.
  const centerTab = (i: number) => {
    const list = listRef.current;
    const el = tabRefs.current[i];
    if (!list || !el) return;
    list.scrollTo({
      left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2,
      behavior: reduceMotion() ? "auto" : "smooth",
    });
  };

  const select = (i: number, focus = false) => {
    setActive(i);
    const el = tabRefs.current[i];
    if (focus) el?.focus();
    centerTab(i);
    const left = panelRefs.current[i]?.offsetLeft;
    if (left === undefined) return;
    if (driving.current) window.clearTimeout(driving.current);
    driving.current = window.setTimeout(() => (driving.current = null), 600);
    trackRef.current?.scrollTo({ left, behavior: reduceMotion() ? "auto" : "smooth" });
  };

  // Swiping the track changes the plan: the panel nearest to the left edge is the active one.
  const onTrackScroll = () => {
    if (driving.current) {
      // A tab click is animating the track: stay out of the way until the scrolling settles.
      window.clearTimeout(driving.current);
      driving.current = window.setTimeout(() => (driving.current = null), 120);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    let best = 0;
    panelRefs.current.forEach((p, i) => {
      const cur = panelRefs.current[best];
      if (
        p &&
        cur &&
        Math.abs(p.offsetLeft - track.scrollLeft) < Math.abs(cur.offsetLeft - track.scrollLeft)
      )
        best = i;
    });
    if (best !== active) {
      setActive(best);
      centerTab(best);
    }
  };

  // A width change moves every panel: keep the active one aligned instead of stranding the track between two.
  // (Only on a real change: observe() also reports the initial size, which would yank an animation back.)
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    let lastWidth = track.clientWidth;
    const ro = new ResizeObserver(() => {
      if (track.clientWidth === lastWidth) return;
      lastWidth = track.clientWidth;
      const left = panelRefs.current[activeRef.current]?.offsetLeft;
      if (left !== undefined) track.scrollTo({ left, behavior: "auto" });
    });
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight"
        ? active === last
          ? 0
          : active + 1
        : e.key === "ArrowLeft"
          ? active === 0
            ? last
            : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <div className="mx-auto mt-8 max-w-4xl rounded-[2rem] bg-primary p-3 text-primary-foreground shadow-[0_2px_6px_rgba(0,0,0,0.12)] dark:bg-[hsl(215_45%_16%)] dark:text-foreground sm:p-4">
      <div className="rounded-full bg-white/10 p-1">
        <div
          ref={listRef}
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="relative flex overflow-x-auto scrollbar-hide"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 rounded-full bg-background shadow-[0_2px_6px_rgba(0,0,0,0.16)] transition-[transform,width] duration-300 ease-out motion-reduce:transition-none dark:bg-white/20 dark:shadow-none"
            style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : { width: 0 }}
          />
          {tabs.map((t, i) => {
            const on = i === active;
            return (
              <button
                key={t.name}
                ref={el => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${baseId}-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => select(i)}
                className={`relative z-10 min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground max-sm:flex-none sm:flex-1 ${
                  on
                    ? `text-foreground dark:text-foreground ${pill ? "" : "bg-background dark:bg-white/20"}`
                    : `${MUTED} hover:text-primary-foreground dark:hover:text-foreground`
                }`}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-6 px-2 pb-2 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-4 lg:pb-4 lg:pt-2">
        <div
          ref={trackRef}
          onScroll={onTrackScroll}
          className="relative flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scrollbar-hide"
        >
          {tabs.map((t, i) => (
            <div
              key={t.name}
              ref={el => {
                panelRefs.current[i] = el;
              }}
              role="tabpanel"
              id={`${baseId}-panel-${i}`}
              aria-labelledby={`${baseId}-tab-${i}`}
              aria-hidden={i !== active}
              className="w-full shrink-0 snap-start"
            >
              <h3 className="font-heading text-2xl font-semibold text-balance">{t.name}</h3>
              <p className={`mt-1 text-sm text-pretty ${MUTED}`}>{t.summary}</p>
              <div className="mt-5 flex flex-col gap-5 text-sm">
                {(["groupOutings", "groupPerks"] as const).map(group => {
                  const rows = t.features
                    .map((f, fi) => ({ f, kind: t.kinds[fi] }))
                    .filter(r => FEATURE_GROUP[r.kind] === group);
                  if (rows.length === 0) return null;
                  return (
                    <div key={group} className="flex flex-col gap-3">
                      <p className="border-b border-white/15 pb-2">{copy[group]}</p>
                      <ul className="flex flex-col gap-3">
                        {rows.map(({ f, kind }) => {
                          const Icon = FEATURE_ICONS[kind];
                          return (
                            <li key={f} className="flex items-start gap-2.5">
                              <Icon
                                className="mt-px h-[1.125rem] w-[1.125rem] shrink-0"
                                aria-hidden="true"
                              />
                              <span className="text-pretty">{f}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
              {t.note && <p className={`mt-3 text-sm text-pretty ${MUTED}`}>{t.note}</p>}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <div role="group" aria-label={copy.payLabel} className="flex gap-2">
            <button
              type="button"
              aria-pressed={!upfront}
              disabled={!tab.upfront}
              onClick={() => setMode("monthly")}
              className={`${CARD} ${!upfront ? CARD_ON : CARD_OFF} disabled:cursor-default`}
            >
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="font-heading text-xl font-semibold tabular-nums">{tab.price}</span>
                <span className={`text-sm ${MUTED}`}>{tab.per}</span>
              </span>
              <span className={`text-xs ${MUTED}`}>{copy.payMonthly}</span>
            </button>
            {tab.upfront && (
              <button
                type="button"
                aria-pressed={upfront}
                onClick={() => setMode("upfront")}
                className={`${CARD} ${upfront ? CARD_ON : CARD_OFF}`}
              >
                <span className="font-heading text-xl font-semibold tabular-nums">
                  {tab.upfront.price}
                </span>
                <span className={`flex flex-wrap gap-x-1.5 text-xs ${MUTED}`}>
                  {upfrontLabel}
                  {upfrontSaving && (
                    <span className="font-medium text-emerald-300">{upfrontSaving}</span>
                  )}
                </span>
              </button>
            )}
          </div>
          <FitLine
            text={upfront && tab.upfront ? tab.upfront.line : tab.monthlyLine}
            className={MUTED}
          />
          <InteractiveHoverButton tone="light" onClick={onCta} className="w-full">
            {cta}
          </InteractiveHoverButton>
          <p className={`text-center text-xs leading-snug text-pretty ${MUTED}`}>{footnote}</p>
        </div>
      </div>
    </div>
  );
}
