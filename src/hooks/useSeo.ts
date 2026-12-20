import { useEffect } from "react";

export const SITE_NAME = "قَرِّب";
export const DEFAULT_TITLE = "قَرِّب | اكتشف الأسر المنتجة والمشاريع المنزلية في السعودية";
export const DEFAULT_DESCRIPTION =
  "قَرِّب منصة سعودية تجمع الأسر المنتجة وأصحاب المشاريع المنزلية. اكتشف المنتجات المحلية حسب المدينة والتصنيف، وتواصل مع صاحب المشروع مباشرة عبر واتساب.";
const DEFAULT_IMAGE_PATH = "/og-image.jpg";

export function siteUrl(): string {
  const configured = import.meta.env.VITE_SITE_URL?.replace(/\/+$/, "");
  return configured || window.location.origin;
}

/** "qarrib.lumen.com.sa" — for showing the address to people (no https://). */
export function siteHost(): string {
  return siteUrl().replace(/^https?:\/\//, "");
}

function absolute(url: string): string {
  if (!url) return `${siteUrl()}${DEFAULT_IMAGE_PATH}`;
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith("data:")) return `${siteUrl()}${DEFAULT_IMAGE_PATH}`;
  return `${siteUrl()}${url.startsWith("/") ? "" : "/"}${url}`;
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(data: object | object[] | undefined) {
  const existing = document.getElementById("page-jsonld");
  if (!data) {
    existing?.remove();
    return;
  }
  const el = existing ?? document.createElement("script");
  el.id = "page-jsonld";
  (el as HTMLScriptElement).type = "application/ld+json";
  el.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(el);
}

export interface SeoInput {
  /** Page title without the site name — "| قَرِّب" is appended. Omit for the default home title. */
  title?: string;
  description?: string;
  image?: string;
  /** Path for the canonical URL; defaults to the current path without query string. */
  canonicalPath?: string;
  /** Private or thin pages (dashboards, account, filtered results). */
  noindex?: boolean;
  type?: "website" | "product" | "profile";
  jsonLd?: object | object[];
}

/** Per-page <title>, description, canonical, robots, Open Graph, Twitter
 * card and JSON-LD. Search engines that run JavaScript (Google) read these;
 * link previews in WhatsApp read only the static tags in index.html. */
export default function useSeo(input: SeoInput) {
  const { title, description, image, canonicalPath, noindex, type, jsonLd } = input;
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
    const desc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, " ").trim().slice(0, 160);
    const url = `${siteUrl()}${canonicalPath ?? window.location.pathname}`;
    const img = absolute(image ?? "");
    const indexable = __SITE_INDEXABLE__ && !noindex;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("name", "robots", indexable ? "index, follow" : "noindex, nofollow");
    setCanonical(url);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", img);
    setMeta("property", "og:type", type ?? "website");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", img);
    setJsonLd(jsonLd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, image, canonicalPath, noindex, type, jsonLdKey]);
}
