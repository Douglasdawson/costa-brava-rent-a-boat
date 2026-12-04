import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { FaqSheet } from "@/components/page";
import { useTranslations } from "@/lib/translations";
import { computeFaqVars, substituteFaqVars } from "@/utils/faqVars";
import type { Boat } from "@shared/schema";

/**
 * Number of items shown on the home. Keep it at 8: HomePageSEO and the SSR bodyFallback emit the
 * FAQPage JSON-LD for the same first 8, so the visible list has to match.
 */
const PREVIEW_COUNT = 8;

/**
 * Home FAQ (v2): the shared kit sheet (born folded, answers stay in the DOM for SEO) instead of
 * the hand-rolled copy of it that lived here.
 */
export default function FAQPreview() {
  const t = useTranslations();
  const { data: boats } = useQuery<Boat[]>({ queryKey: ["/api/boats"] });
  const faqPreview = t.faqPreview!;
  const items = useMemo(() => {
    const vars = computeFaqVars(boats);
    return faqPreview.items.slice(0, PREVIEW_COUNT).map(item => ({
      question: substituteFaqVars(item.question, vars),
      answer: substituteFaqVars(item.answer, vars),
    }));
  }, [faqPreview.items, boats]);

  return <FaqSheet idPrefix="faq-preview" items={items} tone="muted" next="background" />;
}
