import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, X, Calendar, ChevronDown } from "lucide-react";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";
import { useIsMobile } from "@/hooks/use-mobile";
import { useBoatPricingForDate } from "@/hooks/useBoatPricingForDate";
import { useBoatAvailability } from "@/hooks/useBoatAvailability";
import { SEASON_END_MONTH } from "@shared/constants";
import { getMaximumDuration } from "@shared/pricing";
import AvailabilityCalendar, { PARTIAL_TONE } from "./AvailabilityCalendar";
import type { Boat } from "@shared/schema";

/** "10:00" -> "11:00" (wraps at 24h, not a real concern within opening hours) */
function addHour(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${String((h + 1) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Collapses consecutive unavailable hourly slots into readable ranges, e.g. ["10:00","11:00","12:00","13:00"] (all busy) -> ["10:00–14:00"]. */
export function occupiedRanges(slots: { time: string; available: boolean }[]): string[] {
  const ranges: string[] = [];
  let rangeStart: string | null = null;
  let lastTime: string | null = null;
  for (const slot of slots) {
    if (!slot.available) {
      if (rangeStart === null) rangeStart = slot.time;
      lastTime = slot.time;
    } else if (rangeStart !== null) {
      ranges.push(`${rangeStart}–${addHour(lastTime!)}`);
      rangeStart = null;
    }
  }
  if (rangeStart !== null) ranges.push(`${rangeStart}–${addHour(lastTime!)}`);
  return ranges;
}

interface BoatPricingSectionProps {
  boatData: Boat;
  boatId: string;
  requiresLicense: boolean;
  selectedDate: Date | undefined;
  onDateSelect: (date: Date) => void;
  onDateClear: () => void;
  onDurationSelect: (duration: string, dateKey: string) => void;
  translate?: (text: string) => string;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Catalog items can drift to overlapping variants ("Seguro" vs.
 * "Seguro de responsabilidad civil"). Prefer the most specific phrasing:
 * drop anything that is a strict substring of another item, then collapse
 * exact normalized duplicates.
 */
function dedupeIncluded(items: string[]): string[] {
  const norm = (s: string) => s.toLowerCase().trim();
  const seen = new Set<string>();
  const exact = items.filter(item => {
    const key = norm(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return exact.filter(item => {
    const itemN = norm(item);
    return !exact.some(
      other => other !== item && norm(other).includes(itemN) && norm(other).length > itemN.length
    );
  });
}

function formatDayLabel(date: Date, language: string, short: boolean): string {
  try {
    return new Intl.DateTimeFormat(
      language,
      short
        ? { weekday: "short", day: "numeric", month: "short" }
        : { weekday: "long", day: "numeric", month: "long" }
    ).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export default function BoatPricingSection({
  boatData,
  boatId,
  requiresLicense,
  selectedDate,
  onDateSelect,
  onDateClear,
  onDurationSelect,
  translate = s => s,
}: BoatPricingSectionProps) {
  const t = useTranslations();
  const { language } = useLanguage();
  const isMobile = useIsMobile();
  const dayLabel = selectedDate ? formatDayLabel(selectedDate, language, isMobile) : "";

  // min / max bounds for the native date picker. Today through end of operational season.
  const { todayKey, maxKey } = useMemo(() => {
    const now = new Date();
    const t0 = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    // If we're past the end of this season, allow next season instead.
    const year = now.getMonth() + 1 > SEASON_END_MONTH ? now.getFullYear() + 1 : now.getFullYear();
    const lastDay = new Date(year, SEASON_END_MONTH, 0).getDate();
    const tMax = `${year}-${String(SEASON_END_MONTH).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    return { todayKey: t0, maxKey: tMax };
  }, []);

  const handleNativeDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    const [y, m, d] = val.split("-").map(Number);
    onDateSelect(new Date(y, m - 1, d));
  };

  return (
    <Card className="mb-8">
      <CardContent className="space-y-6 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] gap-6 md:gap-10 items-start">
          {/* Calendar — left column on tablet+, compact trigger + bottom sheet on mobile */}
          <div className="md:max-w-none max-w-md mx-auto md:mx-0 w-full">
            {isMobile ? (
              // iOS-friendly pattern: <label> wraps a styled span + an opacity-0
              // native date input on top. The tap lands on the input directly
              // and the browser opens the OS picker. Trying to drive the input
              // via showPicker()/focus()+click() failed on iOS Safari because
              // opacity:0 + pointer-events:none made the input unreachable; the
              // spec also forbids showPicker on hidden inputs (NotAllowedError).
              <label className="relative block w-full cursor-pointer">
                <span
                  className="flex w-full items-center justify-between gap-3 rounded-lg border-2 border-border bg-background px-4 py-3 transition-colors hover:border-foreground/30"
                  data-testid="button-open-calendar"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Calendar
                      className="w-5 h-5 text-primary dark:text-chart-1 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium text-foreground truncate">
                      {selectedDate ? dayLabel : t.boatDetail.checkAvailability}
                    </span>
                  </span>
                  <ChevronDown
                    className="w-4 h-4 text-muted-foreground shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <input
                  type="date"
                  value={selectedDate ? toDateKey(selectedDate) : ""}
                  min={todayKey}
                  max={maxKey}
                  onChange={handleNativeDateChange}
                  onClick={e => {
                    // Desktop browsers at <768px (narrow window, not a touch
                    // device) hit this mobile branch but only FOCUS the date
                    // input on click without opening the calendar — so the user
                    // can't pick a date. showPicker() forces it open. On real
                    // touch devices the OS picker already opens on tap, so this
                    // is a harmless no-op there (and any throw is swallowed).
                    const el = e.currentTarget as HTMLInputElement & {
                      showPicker?: () => void;
                    };
                    try {
                      el.showPicker?.();
                    } catch {
                      /* unsupported/blocked (older Safari) — native tap still works */
                    }
                  }}
                  aria-label={t.boatDetail.checkAvailability}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none border-0 bg-transparent opacity-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2"
                />
              </label>
            ) : (
              <AvailabilityCalendar
                boatId={boatId}
                selectedDate={selectedDate}
                onDateSelect={onDateSelect}
              />
            )}
          </div>

          {/* Pricing — right column on tablet+ */}
          <div aria-live="polite">
            {selectedDate ? (
              <div key={`day-${dayLabel}`} className="animate-in fade-in duration-300">
                <DayPricingMode
                  boatId={boatId}
                  selectedDate={selectedDate}
                  boatData={boatData}
                  requiresLicense={requiresLicense}
                  onDateClear={onDateClear}
                  onDurationSelect={onDurationSelect}
                  dayLabel={dayLabel}
                />
              </div>
            ) : (
              <div key="empty" className="animate-in fade-in duration-300">
                <EmptyPricingState />
              </div>
            )}
          </div>
        </div>

        {boatData.included &&
          boatData.included.length > 0 &&
          (() => {
            const items = dedupeIncluded(boatData.included);
            return (
              <div className="text-sm text-muted-foreground text-left md:text-center pt-4 border-t">
                <p className="mb-3 mt-3">
                  <strong>{t.boatDetail.priceIncludes}</strong>
                </p>
                <div className="flex flex-wrap justify-start md:justify-center items-center gap-4">
                  {items.map((item, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle className="w-3 h-3 text-primary dark:text-chart-1 mr-1" />
                      <span className="text-xs">{translate(item)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
      </CardContent>
    </Card>
  );
}

function EmptyPricingState() {
  const t = useTranslations();
  return (
    <div className="rounded-lg bg-muted p-8 text-center space-y-3">
      <Calendar
        className="w-10 h-10 text-primary dark:text-chart-1/40 mx-auto"
        aria-hidden="true"
      />
      <h3 className="text-base font-semibold font-heading">{t.boatDetail.selectDateTitle}</h3>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto">
        {t.boatDetail.selectDateBody}
      </p>
    </div>
  );
}

interface DayPricingModeProps {
  boatId: string;
  selectedDate: Date;
  boatData: Boat;
  requiresLicense: boolean;
  onDateClear: () => void;
  onDurationSelect: (duration: string, dateKey: string) => void;
  dayLabel: string;
}

function DayPricingMode({
  boatId,
  selectedDate,
  boatData,
  requiresLicense,
  onDateClear,
  onDurationSelect,
  dayLabel,
}: DayPricingModeProps) {
  const t = useTranslations();
  const dateKey = toDateKey(selectedDate);

  // Same queryKey as AvailabilityCalendar (mounted alongside, left column) —
  // TanStack Query serves this from its cache, no extra request in practice.
  const { days: availabilityDays } = useBoatAvailability(boatId, dateKey.slice(0, 7));
  const occupied = useMemo(
    () => occupiedRanges(availabilityDays?.[dateKey]?.slots ?? []),
    [availabilityDays, dateKey]
  );

  const activeDurations = useMemo(() => {
    const set = new Set<string>();
    if (boatData.pricing) {
      (["BAJA", "MEDIA", "ALTA"] as const).forEach(s => {
        const seasonPricing = boatData.pricing?.[s];
        if (!seasonPricing) return;
        Object.entries(seasonPricing.prices).forEach(([d, p]) => {
          if ((p as number) > 0) set.add(d);
        });
      });
    }
    // Licence-free boats are limited to 4h all season, so hide any slot above
    // the maximum for the selected date (owner rule 2026-09-03, mirrors
    // getAvailableDurationsForDate / the booking wizard).
    const maxDuration = getMaximumDuration(boatId, selectedDate);
    if (maxDuration) {
      const maxHours = parseInt(maxDuration);
      for (const d of Array.from(set)) {
        if (parseInt(d) > maxHours) set.delete(d);
      }
    }
    return set;
  }, [boatData.pricing, boatId, selectedDate]);

  // One hook per possible duration. Hooks must be unconditional, but each one
  // gates its own fetch via `enabled` so we don't hit the API for slots the boat
  // doesn't sell. The filter at the bottom keeps the final array clean.
  const p1h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "1h",
    enabled: activeDurations.has("1h"),
  });
  const p2h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "2h",
    enabled: activeDurations.has("2h"),
  });
  const p3h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "3h",
    enabled: activeDurations.has("3h"),
  });
  const p4h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "4h",
    enabled: activeDurations.has("4h"),
  });
  const p6h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "6h",
    enabled: activeDurations.has("6h"),
  });
  const p8h = useBoatPricingForDate({
    boatId,
    date: dateKey,
    duration: "8h",
    enabled: activeDurations.has("8h"),
  });

  const results = useMemo(
    () =>
      [
        { duration: "1h", ...p1h },
        { duration: "2h", ...p2h },
        { duration: "3h", ...p3h },
        { duration: "4h", ...p4h },
        { duration: "6h", ...p6h },
        { duration: "8h", ...p8h },
      ].filter(r => activeDurations.has(r.duration)),
    [activeDurations, p1h, p2h, p3h, p4h, p6h, p8h]
  );

  const isLoading = results.length > 0 && results.every(r => r.finalPrice === null);
  const allEmpty = !isLoading && results.every(r => r.finalPrice === null);

  return (
    <div className="space-y-4">
      {/* The label only appears from lg. The two column layout starts at md,
          where the price column is about 250px wide: with the label showing
          from sm, the heading was left with a sliver and broke into three
          lines. Below lg the button is the X alone, named by its aria-label. */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-balance text-base font-semibold font-heading">
          {t.boatDetail.pricesForDay.replace("{day}", dayLabel)}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDateClear}
          aria-label={t.boatDetail.backToSeasonPrices}
          title={t.boatDetail.backToSeasonPrices}
          className="text-xs h-7 shrink-0 text-muted-foreground hover:text-foreground -mt-1"
          data-testid="button-back-to-season-prices"
        >
          <X className="w-3 h-3 lg:mr-1" />
          <span className="hidden lg:inline">{t.boatDetail.backToSeasonPrices}</span>
        </Button>
      </div>

      {occupied.length > 0 && (
        <p
          className={cn("text-sm rounded-lg px-3 py-2 border", PARTIAL_TONE)}
          data-testid="text-occupied-hours"
        >
          {t.boatDetail.occupiedHoursForDay.replace("{ranges}", occupied.join(", "))}
        </p>
      )}

      <div className="bg-muted rounded-lg p-4 md:p-6">
        {isLoading ? (
          <div
            className="flex flex-wrap justify-center gap-x-3 gap-y-6"
            role="status"
            aria-label={t.boatDetail.loadingPrices}
          >
            {results.map(r => (
              <div
                key={`skel-${r.duration}`}
                className="text-center p-3 rounded-lg bg-background border w-[calc(50%-0.375rem)] sm:w-[160px]"
                aria-hidden="true"
              >
                <div className="h-7 w-16 mx-auto bg-foreground/10 animate-pulse rounded mb-1" />
                <div className="h-4 w-12 mx-auto bg-foreground/5 animate-pulse rounded" />
              </div>
            ))}
          </div>
        ) : allEmpty ? (
          <p className="text-sm text-muted-foreground text-center">
            {t.boatDetail.noPricesForDate}
          </p>
        ) : (
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-6">
            {results.map(r => {
              if (r.finalPrice === null) return null;
              const isRecommended = !requiresLicense && r.duration === "4h";
              const hasDiff = r.hasOverride && r.basePrice !== null && r.basePrice !== r.finalPrice;
              // Strike-through only for discounts. For surcharges, striking the cheaper
              // catalogue price reads as the inverse of the e-commerce convention.
              const showStrikethroughBase =
                hasDiff && r.basePrice !== null && r.finalPrice < r.basePrice;
              const ariaLabel = `${t.hero.bookNow} ${r.duration} · ${r.finalPrice}€${
                isRecommended ? ` · ${t.boatDetail.recommendedBadge}` : ""
              }`;
              return (
                <button
                  key={r.duration}
                  type="button"
                  onClick={() => onDurationSelect(r.duration, dateKey)}
                  aria-label={ariaLabel}
                  className={`relative text-center p-3 rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none w-[calc(50%-0.375rem)] sm:w-[160px] ${
                    isRecommended
                      ? "bg-background border-2 border-cta hover:shadow-lg hover:-translate-y-0.5"
                      : "bg-background border hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-sm"
                  }`}
                  data-testid={`button-duration-${r.duration}`}
                >
                  {isRecommended && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cta text-white dark:text-background text-[length:calc(10px_-_var(--fs-cut))] font-bold px-3 py-0.5 rounded-full whitespace-nowrap tracking-wide">
                      {t.boatDetail.recommendedBadge}
                    </span>
                  )}
                  <div
                    className={`font-bold tabular-nums ${
                      isRecommended
                        ? "text-xl text-primary dark:text-chart-1"
                        : "text-lg text-primary dark:text-chart-1"
                    }`}
                  >
                    {r.finalPrice}€
                  </div>
                  <div className="text-sm text-muted-foreground">{r.duration}</div>
                  {showStrikethroughBase && (
                    <div className="text-[length:calc(10px_-_var(--fs-cut))] line-through text-muted-foreground mt-0.5 tabular-nums">
                      {r.basePrice}€
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
