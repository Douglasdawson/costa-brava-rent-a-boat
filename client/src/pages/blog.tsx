import React, { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { Button } from "@/components/ui/button";
import { Calendar, User, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useBookingModal } from "@/hooks/bookingModalContext";
import { PageHero, Sheet, PageShell } from "@/components/page";
import { useTranslations } from "@/lib/translations";
import {
  getSEOConfig,
  generateHreflangLinks,
  generateCanonicalUrl,
  generateBreadcrumbSchema,
} from "@/utils/seo-config";
import type { BlogPost } from "@shared/schema";

const LOCALE_MAP: Record<string, string> = {
  es: "es-ES",
  en: "en-GB",
  ca: "ca-ES",
  fr: "fr-FR",
  de: "de-DE",
  nl: "nl-NL",
  it: "it-IT",
  ru: "ru-RU",
};

const CATEGORY_TRANSLATIONS: Record<string, Record<string, string>> = {
  Destinos: {
    es: "Destinos",
    en: "Destinations",
    ca: "Destinacions",
    fr: "Destinations",
    de: "Reiseziele",
    nl: "Bestemmingen",
    it: "Destinazioni",
    ru: "Направления",
  },
  Consejos: {
    es: "Consejos",
    en: "Tips",
    ca: "Consells",
    fr: "Conseils",
    de: "Tipps",
    nl: "Tips",
    it: "Consigli",
    ru: "Советы",
  },
  Guías: {
    es: "Guías",
    en: "Guides",
    ca: "Guies",
    fr: "Guides",
    de: "Anleitungen",
    nl: "Gidsen",
    it: "Guide",
    ru: "Гиды",
  },
  Aventuras: {
    es: "Aventuras",
    en: "Adventures",
    ca: "Aventures",
    fr: "Aventures",
    de: "Abenteuer",
    nl: "Avonturen",
    it: "Avventure",
    ru: "Приключения",
  },
  Naturaleza: {
    es: "Naturaleza",
    en: "Nature",
    ca: "Natura",
    fr: "Nature",
    de: "Natur",
    nl: "Natuur",
    it: "Natura",
    ru: "Природа",
  },
  Gastronomía: {
    es: "Gastronomía",
    en: "Gastronomy",
    ca: "Gastronomia",
    fr: "Gastronomie",
    de: "Gastronomie",
    nl: "Gastronomie",
    it: "Gastronomia",
    ru: "Гастрономия",
  },
  Cultura: {
    es: "Cultura",
    en: "Culture",
    ca: "Cultura",
    fr: "Culture",
    de: "Kultur",
    nl: "Cultuur",
    it: "Cultura",
    ru: "Культура",
  },
  Seguridad: {
    es: "Seguridad",
    en: "Safety",
    ca: "Seguretat",
    fr: "Sécurité",
    de: "Sicherheit",
    nl: "Veiligheid",
    it: "Sicurezza",
    ru: "Безопасность",
  },
  Familia: {
    es: "Familia",
    en: "Family",
    ca: "Família",
    fr: "Famille",
    de: "Familie",
    nl: "Familie",
    it: "Famiglia",
    ru: "Семья",
  },
  Rutas: {
    es: "Rutas",
    en: "Routes",
    ca: "Rutes",
    fr: "Itinéraires",
    de: "Routen",
    nl: "Routes",
    it: "Percorsi",
    ru: "Маршруты",
  },
};

/** Normalize common category typos (e.g. "Guias" without accent) to the canonical form */
const CATEGORY_ALIASES: Record<string, string> = {
  Guias: "Guías",
};

function normalizeCategory(category: string): string {
  // Normalize render capitalization ("guías" / "GUÍAS" → "Guías") so pills look
  // consistent and the category filter doesn't show case-duplicates.
  const trimmed = category.trim();
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  return CATEGORY_ALIASES[capitalized] || capitalized;
}

function localizeCategory(category: string, lang: string): string {
  const normalized = normalizeCategory(category);
  return CATEGORY_TRANSLATIONS[normalized]?.[lang] || normalized;
}

const POSTS_PER_PAGE = 8;

function localized(
  byLang: Record<string, string> | null | undefined,
  fallback: string | null | undefined,
  lang: string
): string {
  if (byLang && byLang[lang]) return byLang[lang];
  return fallback || "";
}

function estimateReadingTime(content: string | null | undefined): number {
  if (!content) return 3;
  const words = content.trim().split(/\s+/).length;
  return Math.max(2, Math.ceil(words / 200));
}

/** Memo'd category pill button to avoid re-renders when other categories change */
const CategoryButton = React.memo(function CategoryButton({
  category,
  isSelected,
  label,
  onSelect,
}: {
  category: string;
  isSelected: boolean;
  label: string;
  onSelect: (cat: string) => void;
}) {
  const handleClick = useCallback(() => onSelect(category), [onSelect, category]);
  return (
    <button
      onClick={handleClick}
      className={`min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 ${
        isSelected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-transparent text-muted-foreground [@media(hover:hover)]:hover:border-foreground/40 [@media(hover:hover)]:hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
});

/** Memo'd blog post card rendered inside .map() to avoid unnecessary re-renders */
const BlogPostCard = React.memo(function BlogPostCard({
  post,
  language,
  bp,
}: {
  post: BlogPost;
  language: string;
  bp: Record<string, string>;
}) {
  const { localizedPath } = useLanguage();
  return (
    <Link href={localizedPath("blogDetail", post.slug)}>
      <article className="group cursor-pointer h-full" data-testid={`link-blog-card-${post.slug}`}>
        {/* Image */}
        {post.featuredImage && (
          <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-2xl">
            <img
              src={post.featuredImage}
              alt={
                localized(
                  post.featuredImageAltByLang as Record<string, string> | null,
                  null,
                  language
                ) ||
                localized(post.titleByLang as Record<string, string> | null, post.title, language)
              }
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-[1.03]"
              loading="lazy"
              width={800}
              height={450}
              data-testid={`img-blog-${post.slug}`}
              onError={e => {
                (e.target as HTMLImageElement).src = "/images/blog/barco-mar.webp";
              }}
            />
            {/* Subtle bottom gradient for depth */}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        )}

        {/* Meta line: plain text, category is real information */}
        <div className="mb-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className="font-medium text-foreground/80"
            data-testid={`badge-category-${post.slug}`}
          >
            {localizeCategory(post.category, language)}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {estimateReadingTime(post.content)} {bp.minRead}
          </span>
        </div>

        {/* Title */}
        <h3
          className="mb-2 font-display text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors duration-200 motion-reduce:transition-none [@media(hover:hover)]:group-hover:text-primary/80"
          data-testid={`text-title-${post.slug}`}
        >
          {localized(post.titleByLang as Record<string, string> | null, post.title, language)}
        </h3>

        {/* Excerpt */}
        {(post.excerpt || post.excerptByLang) && (
          <p
            className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-3"
            data-testid={`text-excerpt-${post.slug}`}
          >
            {localized(post.excerptByLang as Record<string, string> | null, post.excerpt, language)}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/50">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1" data-testid={`text-author-${post.slug}`}>
              <User className="w-3.5 h-3.5" />
              {post.author}
            </span>
            {post.publishedAt && (
              <span className="flex items-center gap-1" data-testid={`text-date-${post.slug}`}>
                <Calendar className="w-3.5 h-3.5" />
                {new Date(post.publishedAt).toLocaleDateString(LOCALE_MAP[language] || "es-ES")}
              </span>
            )}
          </div>
          <span className="text-xs font-medium text-foreground/60 group-hover:text-[hsl(var(--cta))] transition-colors flex items-center gap-1">
            {bp.readMore}
            <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
});

/** Inline CTA banner inserted between blog post rows */
function BlogListCtaBanner({ bp }: { bp: Record<string, string> }) {
  const { openBookingModal } = useBookingModal();

  return (
    <div
      className="col-span-full flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
      data-testid="blog-list-cta-banner"
    >
      <p className="font-heading font-semibold text-foreground text-center sm:text-left">
        {bp.ctaBanner || "Ya sabes que barco quieres? Reserva desde 70\u20AC/h"}
      </p>
      <InteractiveHoverButton
        tone="dark"
        className="shrink-0 px-8"
        onClick={() => openBookingModal()}
        data-testid="button-blog-list-cta"
      >
        {bp.ctaBannerButton || "Reservar ahora"}
      </InteractiveHoverButton>
    </div>
  );
}

/** Post grid with CTA banner injected after every 6 posts */
function BlogPostGrid({
  posts,
  language,
  bp,
}: {
  posts: BlogPost[];
  language: string;
  bp: Record<string, string>;
}) {
  const CTA_INTERVAL = 6;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7">
      {posts.map((post, index) => (
        <React.Fragment key={post.id}>
          <BlogPostCard post={post} language={language} bp={bp} />
          {(index + 1) % CTA_INTERVAL === 0 && index + 1 < posts.length && (
            <BlogListCtaBanner bp={bp} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const { language, localizedPath } = useLanguage();
  const t = useTranslations();
  const bp = t.blogPage!;

  // SEO Configuration
  const seoConfig = getSEOConfig("blog", language);
  const hreflangLinks = generateHreflangLinks("blog");
  const canonical = generateCanonicalUrl("blog", language);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: t.breadcrumbs.home, url: "/" },
    { name: t.breadcrumbs.blog, url: "/blog" },
  ]);

  // Fetch all published blog posts
  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });

  // ItemList schema — makes the index discoverable as a structured list of
  // BlogPosting items (position + url + headline). GEO benefit: answer engines
  // can enumerate posts by topic when the page carries this graph.
  const origin = canonical.replace(/\/(?:es|en|ca|fr|de|nl|it|ru)\/blog.*$/, "");
  const itemListSchema =
    posts && posts.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          "@id": `${canonical}#itemlist`,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: posts.length,
          itemListElement: posts.slice(0, 20).map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${origin}/${language}/blog/${p.slug}`,
            name: localized(p.titleByLang as Record<string, string> | null, p.title, language),
            datePublished: p.publishedAt ?? p.createdAt ?? undefined,
          })),
        }
      : null;

  const combinedJsonLd = itemListSchema
    ? { "@context": "https://schema.org", "@graph": [breadcrumbSchema, itemListSchema] }
    : breadcrumbSchema;

  // Get unique categories (normalized to avoid duplicates like "Guias" vs "Guías")
  const categories = posts
    ? Array.from(new Set(posts.map(p => normalizeCategory(p.category))))
    : [];

  // Filter posts by category (compare normalized values)
  const filteredPosts =
    selectedCategory === "all"
      ? posts || []
      : posts?.filter(p => normalizeCategory(p.category) === selectedCategory) || [];

  // Reset to page 1 when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);

  // Separate featured post (most recent) from the rest
  const featuredPost =
    selectedCategory === "all" && currentPage === 1 && filteredPosts.length > 0
      ? filteredPosts[0]
      : null;

  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  // Pagination on grid posts only
  const totalPages = Math.ceil(gridPosts.length / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = gridPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  const handleCategorySelect = useCallback((cat: string) => {
    setSelectedCategory(cat);
  }, []);

  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goToPrevious = useCallback(() => {
    if (currentPage > 1) goToPage(currentPage - 1);
  }, [currentPage, goToPage]);
  const goToNext = useCallback(() => {
    if (currentPage < totalPages) goToPage(currentPage + 1);
  }, [currentPage, totalPages, goToPage]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push("...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...");
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, "...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
      pages.push("...", totalPages);
    }
    return pages;
  };

  // --- Loading ---
  if (isLoading) {
    return (
      <PageShell
        seo={
          <SEO
            title={seoConfig.title}
            description={seoConfig.description}
            ogImage={seoConfig.image}
            canonical={canonical}
            hreflang={hreflangLinks}
            jsonLd={combinedJsonLd}
            robots={["ca", "it", "ru"].includes(language) ? "noindex, follow" : undefined}
          />
        }
        progress={false}
        className="bg-muted/30"
      >
        <>
          {/* Skeleton header */}
          <div className="container mx-auto px-4 pt-20 sm:pt-24 pb-8 md:pb-12">
            <div className="max-w-3xl space-y-4">
              <div className="h-10 md:h-14 bg-muted animate-pulse rounded-lg w-2/3" />
              <div className="h-5 bg-muted animate-pulse rounded w-full max-w-2xl" />
            </div>
          </div>
          {/* Skeleton category pills */}
          <div className="bg-background">
            <div className="container mx-auto px-4 py-6">
              <div className="flex gap-2">
                {[80, 100, 90, 110, 70].map((w, i) => (
                  <div
                    key={i}
                    className="h-9 bg-muted animate-pulse rounded-full shrink-0"
                    style={{ width: w }}
                  />
                ))}
              </div>
            </div>
          </div>
          {/* Skeleton grid */}
          <div className="bg-background py-8">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <div className="aspect-[16/9] animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
                    <div className="flex gap-2">
                      <div className="h-5 w-16 bg-muted animate-pulse rounded" />
                      <div className="h-5 w-20 bg-muted animate-pulse rounded" />
                    </div>
                    <div className="h-6 bg-muted animate-pulse rounded w-5/6" />
                    <div className="h-4 bg-muted animate-pulse rounded w-full" />
                    <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      </PageShell>
    );
  }

  // --- Error ---
  if (isError) {
    return (
      <PageShell
        seo={
          <SEO
            title={seoConfig.title}
            description={seoConfig.description}
            ogImage={seoConfig.image}
            canonical={canonical}
            hreflang={hreflangLinks}
            jsonLd={combinedJsonLd}
            robots={["ca", "it", "ru"].includes(language) ? "noindex, follow" : undefined}
          />
        }
        progress={false}
      >
        <>
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
            <div className="text-center max-w-md">
              <h2 className="text-h2 font-semibold tracking-tight text-foreground mb-4">
                {bp.errorTitle}
              </h2>
              <p className="text-muted-foreground mb-6">{bp.errorDescription}</p>
              <Button
                onClick={() => window.location.reload()}
                size="lg"
                data-testid="button-reload"
              >
                {bp.retry}
              </Button>
            </div>
          </div>
        </>
      </PageShell>
    );
  }

  return (
    <PageShell
      seo={
        <SEO
          title={seoConfig.title}
          description={seoConfig.description}
          ogImage={seoConfig.image}
          canonical={canonical}
          hreflang={hreflangLinks}
          jsonLd={combinedJsonLd}
          robots={["ca", "it", "ru"].includes(language) ? "noindex, follow" : undefined}
        />
      }
      progress={false}
    >
      <>
        <PageHero
          variant="navy"
          size="h1"
          as="header"
          title={bp.title}
          subtitle={bp.subtitle}
          subtitleClassName="lg:max-w-none lg:whitespace-nowrap"
          backdrop={
            <picture>
              <source media="(min-width: 640px)" srcSet="/images/blog/hero-cielo-desktop.webp" />
              <img
                src="/images/blog/hero-cielo-movil.webp"
                alt=""
                width={512}
                height={900}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          }
          next="background"
        />

        <Sheet tone="background" next="footer" className="py-10 sm:py-16">
          {/* Category pills */}
          <div>
            <div className="container mx-auto px-4 pb-6">
              <div
                className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0"
                data-testid="select-category-filter"
              >
                <CategoryButton
                  category="all"
                  isSelected={selectedCategory === "all"}
                  label={bp.allCategories}
                  onSelect={handleCategorySelect}
                />
                {categories.map(cat => (
                  <CategoryButton
                    key={cat}
                    category={cat}
                    isSelected={selectedCategory === cat}
                    label={localizeCategory(cat, language)}
                    onSelect={handleCategorySelect}
                  />
                ))}
              </div>

              {/* Post count */}
              <p className="mt-4 text-sm text-muted-foreground" data-testid="text-posts-count">
                {filteredPosts.length} {filteredPosts.length === 1 ? bp.article : bp.articles}
                {selectedCategory !== "all" &&
                  ` ${bp.inCategory} ${localizeCategory(selectedCategory, language)}`}
              </p>
            </div>
          </div>

          {/* Featured Post — large cinematic card, only on first page + "all" category */}
          {featuredPost && (
            <section className="pb-8 md:pb-12">
              <div className="container mx-auto px-4">
                <Link href={localizedPath("blogDetail", featuredPost.slug)}>
                  <article
                    className="group relative bg-foreground dark:bg-[hsl(215_45%_16%)] rounded-2xl overflow-hidden cursor-pointer"
                    data-testid={`link-blog-card-${featuredPost.slug}`}
                  >
                    <div className="grid md:grid-cols-2 min-h-[320px] md:min-h-[420px]">
                      {/* Image side */}
                      <div className="relative overflow-hidden">
                        {featuredPost.featuredImage ? (
                          <img
                            src={featuredPost.featuredImage}
                            alt={
                              localized(
                                featuredPost.featuredImageAltByLang as Record<
                                  string,
                                  string
                                > | null,
                                null,
                                language
                              ) ||
                              localized(
                                featuredPost.titleByLang as Record<string, string> | null,
                                featuredPost.title,
                                language
                              )
                            }
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-105"
                            loading="eager"
                            {...({
                              fetchpriority: "high",
                            } as unknown as React.ImgHTMLAttributes<HTMLImageElement>)}
                            width={1200}
                            height={630}
                            data-testid={`img-blog-${featuredPost.slug}`}
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-primary/40" />
                        )}
                        {/* Gradient fade into text side on mobile */}
                        <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-transparent via-transparent to-foreground/90 md:to-foreground dark:to-[hsl(215_45%_16%)]/90 md:dark:to-[hsl(215_45%_16%)]" />
                      </div>

                      {/* Text side */}
                      <div className="relative flex flex-col justify-center p-6 md:p-10 lg:p-14 text-primary-foreground">
                        <p
                          className="mb-4 text-sm text-primary-foreground/80"
                          data-testid={`badge-category-${featuredPost.slug}`}
                        >
                          {localizeCategory(featuredPost.category, language)}
                        </p>

                        <h2
                          className="mb-4 font-display text-h2 font-semibold leading-tight tracking-tight text-balance"
                          data-testid={`text-title-${featuredPost.slug}`}
                        >
                          {localized(
                            featuredPost.titleByLang as Record<string, string> | null,
                            featuredPost.title,
                            language
                          )}
                        </h2>

                        {(featuredPost.excerpt || featuredPost.excerptByLang) && (
                          <p
                            className="text-primary-foreground/80 text-base md:text-lg leading-relaxed line-clamp-3 mb-6"
                            data-testid={`text-excerpt-${featuredPost.slug}`}
                          >
                            {localized(
                              featuredPost.excerptByLang as Record<string, string> | null,
                              featuredPost.excerpt,
                              language
                            )}
                          </p>
                        )}

                        <div className="flex items-center gap-4 text-sm text-white/50 mt-auto">
                          <span
                            className="flex items-center gap-1.5"
                            data-testid={`text-author-${featuredPost.slug}`}
                          >
                            <User className="w-3.5 h-3.5" />
                            {featuredPost.author}
                          </span>
                          {featuredPost.publishedAt && (
                            <span
                              className="flex items-center gap-1.5"
                              data-testid={`text-date-${featuredPost.slug}`}
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(featuredPost.publishedAt).toLocaleDateString(
                                LOCALE_MAP[language] || "es-ES"
                              )}
                            </span>
                          )}
                          <span>
                            {estimateReadingTime(featuredPost.content)} {bp.minRead}
                          </span>
                        </div>

                        {/* Arrow indicator */}
                        <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center transition-transform duration-300 motion-reduce:transition-none [@media(hover:hover)]:group-hover:translate-x-1">
                          <ArrowRight className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              </div>
            </section>
          )}

          {/* Post Grid — mixed layout */}
          <section className="py-4 md:py-8">
            <div className="container mx-auto px-4">
              {paginatedPosts.length === 0 && !featuredPost ? (
                <div className="text-center py-16 space-y-4">
                  <p className="text-muted-foreground text-lg">{bp.noArticles}</p>
                  {selectedCategory !== "all" && (
                    <Button
                      variant="outline"
                      onClick={() => setSelectedCategory("all")}
                      className="rounded-full"
                    >
                      {bp.allCategories}
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div key={currentPage} className="animate-in fade-in duration-200">
                    <BlogPostGrid posts={paginatedPosts} language={language} bp={bp} />
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex flex-wrap justify-center items-center gap-2 mt-12 pt-8 border-t border-border/50">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={goToPrevious}
                        disabled={currentPage === 1}
                        data-testid="button-pagination-prev"
                        aria-label={bp.prevPage}
                        className="rounded-full"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>

                      {getPageNumbers().map((page, index) =>
                        page === "..." ? (
                          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
                            ...
                          </span>
                        ) : (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "ghost"}
                            onClick={() => goToPage(page as number)}
                            data-testid={`button-pagination-${page}`}
                            aria-label={`${bp.goToPage} ${page}`}
                            aria-current={currentPage === page ? "page" : undefined}
                            className={`rounded-full w-10 h-10 pointer-coarse:w-11 pointer-coarse:h-11 ${currentPage === page ? "" : "text-muted-foreground"}`}
                          >
                            {page}
                          </Button>
                        )
                      )}

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={goToNext}
                        disabled={currentPage === totalPages}
                        data-testid="button-pagination-next"
                        aria-label={bp.nextPage}
                        className="rounded-full"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </Sheet>
      </>
    </PageShell>
  );
}

export default React.memo(BlogPage);
