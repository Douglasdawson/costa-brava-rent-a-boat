import type { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ReadingProgressBar } from "@/components/ReadingProgressBar";
import { BookingStickyBar } from "@/components/MobileStickyBar";
import { cn } from "@/lib/utils";

/**
 * The frame every public content page shares: SEO head, navigation, reading progress, the
 * page body (inside the single <main id="main-content"> the skip-link targets, so pages must not
 * render their own <main>), an optional sticky bar and the footer. Keep it dumb: per-page SEO and JSON-LD
 * stay in the page and are passed in as `seo`.
 */
export function PageShell({
  seo,
  sticky,
  progress = true,
  className,
  children,
}: {
  /** The page's own <SEO .../> (and any JSON-LD), rendered first. */
  seo?: ReactNode;
  /** "booking" = the standard booking bar; a node = a custom <MobileStickyBar>; omit for none. */
  sticky?: "booking" | ReactNode;
  progress?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      {seo}
      <Navigation />
      {progress && <ReadingProgressBar />}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {sticky === "booking" ? <BookingStickyBar /> : sticky}
      <Footer />
    </div>
  );
}
