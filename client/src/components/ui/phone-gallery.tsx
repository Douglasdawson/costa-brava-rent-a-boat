import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Phone-only horizontal scroll-snap gallery (the Apple "card set" pattern): a row of tiles with the
 * next one peeking in, plus dots. Every class is `max-sm:` so from sm up the markup is untouched.
 */
export const PHONE_SCROLLER =
  "max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:scroll-px-4 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden";
/** Width of one tile in the row; `82%` leaves a sliver of the next one visible. */
export const PHONE_ITEM = "max-sm:w-[82%] max-sm:shrink-0 max-sm:snap-start";

const PHONE_QUERY = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const mql = window.matchMedia(PHONE_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
/** True under Tailwind's `sm` (640px). Only used by client-rendered lists, so no hydration flash. */
export const useIsPhone = () =>
  useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  );

/**
 * Tracks which tile is in view and lets the dots jump to one. With `autoplayMs` it also advances by
 * itself (looping), but only while the row is on screen and the tab is visible, never with
 * prefers-reduced-motion, and for good once the visitor touches, scrolls or focuses it.
 * Where the row does not overflow (sm and up) there is nothing to scroll, so it never ticks.
 */
export function usePhoneGallery(count: number, autoplayMs?: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const step = () => {
    const el = ref.current;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !first) return 0;
    return first.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };
  const onScroll = () => {
    const w = step();
    if (ref.current && w) setActive(Math.min(count - 1, Math.round(ref.current.scrollLeft / w)));
  };
  const goTo = (i: number) => {
    stopped.current = true;
    ref.current?.scrollTo({
      left: i * step(),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const stopped = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !autoplayMs || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    const stop = () => (stopped.current = true);
    const events = ["pointerdown", "touchstart", "wheel", "keydown", "focusin"] as const;
    events.forEach(ev => el.addEventListener(ev, stop, { passive: true }));
    const id = window.setInterval(() => {
      const w = step();
      if (stopped.current || !inView || document.hidden || !w || el.scrollWidth <= el.clientWidth + 1)
        return;
      const next = (Math.round(el.scrollLeft / w) + 1) % count;
      el.scrollTo({ left: next * w, behavior: "smooth" });
    }, autoplayMs);
    return () => {
      window.clearInterval(id);
      io.disconnect();
      events.forEach(ev => el.removeEventListener(ev, stop));
    };
  }, [autoplayMs, count]);
  const reset = useCallback(() => {
    ref.current?.scrollTo({ left: 0 });
    setActive(0);
  }, []);
  return { ref, active, onScroll, goTo, reset };
}

export function GalleryDots({
  labels,
  active,
  onSelect,
}: {
  labels: string[];
  active: number;
  onSelect: (i: number) => void;
}) {
  if (labels.length < 2) return null;
  return (
    <div className="mt-4 flex justify-center sm:hidden">
      {labels.map((label, i) => (
        <button
          key={`${label}-${i}`}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={label}
          aria-current={active === i ? "true" : undefined}
          className="flex size-8 items-center justify-center"
        >
          <span
            className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
              active === i ? "w-5 bg-foreground" : "w-2 bg-foreground/25"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
