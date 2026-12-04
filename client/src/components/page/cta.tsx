import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { H2, ON_NAVY_SOFT, Rise, Sheet, type SheetPad, type Tone } from "./primitives";

/** Centred closing band on navy: title, text and one or two actions. */
export function CtaSheet({
  title,
  text,
  actions,
  next = "background",
  pad = "lg",
}: {
  title: ReactNode;
  text?: ReactNode;
  actions: ReactNode;
  next?: Tone;
  pad?: SheetPad;
}) {
  return (
    <Sheet tone="navy" next={next} pad={pad} contained>
      <Rise className="mx-auto max-w-3xl text-center">
        <h2 className={H2}>{title}</h2>
        {text && (
          <p
            className={cn(
              "mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty sm:text-lg",
              ON_NAVY_SOFT
            )}
          >
            {text}
          </p>
        )}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {actions}
        </div>
      </Rise>
    </Sheet>
  );
}
