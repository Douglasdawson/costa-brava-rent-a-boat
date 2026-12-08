import { Check } from "lucide-react";

interface BookingProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
}

/**
 * Numbered dots, one per step. Every dot carries its full name in aria-label; there is no visible caption.
 */
export default function BookingProgressBar({
  currentStep,
  totalSteps,
  stepLabels,
}: BookingProgressBarProps) {
  return (
    <nav aria-label="Booking progress" className="w-full">
      <div className="flex items-center w-full">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNum = index + 1;
          const isComplete = currentStep > stepNum;
          const isActive = currentStep === stepNum;

          return (
            <div key={stepNum} className="flex items-center flex-1 last:flex-none">
              <div
                role="img"
                className={`
                  w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[length:calc(11px_-_var(--fs-cut))] font-bold
                  transition-all duration-300
                  ${
                    isComplete
                      ? "bg-foreground dark:bg-[hsl(215_45%_16%)] text-white"
                      : isActive
                        ? "bg-foreground dark:bg-[hsl(215_45%_16%)] text-white step-pulse"
                        : "bg-transparent border-2 border-border text-muted-foreground"
                  }
                `}
                aria-label={`Step ${stepNum}: ${stepLabels[index] || ""}${isComplete ? " (completed)" : isActive ? " (current)" : ""}`}
                aria-current={isActive ? "step" : undefined}
              >
                {isComplete ? (
                  <Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <span>{stepNum}</span>
                )}
              </div>

              {/* Connecting line (not after the last step). */}
              {index < totalSteps - 1 && (
                <div className="flex-1 min-w-[10px] h-0.5 mx-1.5 relative overflow-hidden rounded-full bg-border">
                  <div
                    className="absolute left-0 top-0 h-full bg-foreground rounded-full transition-all duration-500 ease-out"
                    style={{ width: isComplete ? "100%" : isActive ? "50%" : "0%" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
