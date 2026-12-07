import { isValidLang, switchLanguagePath, getLocalizedPath } from "./i18n-routes";
import type { LangCode } from "./seoConstants";

const SITE_HOSTS = new Set(["costabravarentaboat.com", "www.costabravarentaboat.com"]);

/**
 * Normalises a link written inside a blog post (Markdown) for a page in `lang`. Posts were written over years with
 * unprefixed paths (/barco/x, /blog/x, /destinos/x), with /barcos (301 to a retired category) and /es/barcos (404),
 * and with bare #anchors. Used by the SSR body (what crawlers without JS read) and by blog-detail.tsx, so both agree.
 *
 * Returns the href to emit, or null when the link must be dropped and only its text kept (bare #anchor, mailto:,
 * javascript:, anything that is not http(s) or a root-relative path).
 */
export function normalizeBlogHref(rawHref: string, lang: LangCode): string | null {
  const href = rawHref.trim();
  if (!href || href.startsWith("#")) return null;

  let path = href;
  if (/^https?:\/\//i.test(href)) {
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      return null;
    }
    if (!SITE_HOSTS.has(url.hostname.toLowerCase())) return href; // external: untouched
    path = `${url.pathname}${url.search}${url.hash}`;
  } else if (!href.startsWith("/") || href.startsWith("//")) {
    return null;
  }

  const m = path.match(/^([^?#]*)(.*)$/);
  const pathname = m?.[1] ?? path;
  const tail = m?.[2] ?? "";
  const segments = pathname.split("/").filter(Boolean);
  const prefixed = segments.length > 0 && isValidLang(segments[0]);
  const rest = prefixed ? segments.slice(1) : segments;

  // Files and non-page paths (/images/x.jpg, /api/..., /sitemap.xml) are not language routes.
  if (
    /\.[a-z0-9]{2,5}$/i.test(pathname) ||
    ["api", "assets", "images", "fonts"].includes(rest[0] ?? "")
  )
    return `${pathname}${tail}`;

  // /barcos and /es/barcos never existed as pages (the first 301s to the retired licence-free category).
  if (rest.length === 1 && rest[0] === "barcos")
    return `${getLocalizedPath("categoryLicensed", lang)}${tail}`;

  // Unprefixed legacy path: it is Spanish; then translate the slug to the page language.
  const asEs = prefixed ? pathname : `/es${pathname === "/" ? "" : pathname}`;
  return `${switchLanguagePath(asEs, lang)}${tail}`;
}
