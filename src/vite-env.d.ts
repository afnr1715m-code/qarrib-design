/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  /** The official public address, e.g. https://qarrib.lumen.com.sa — used for canonical
   * URLs, Open Graph and the sitemap. Falls back to the current origin. */
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Decided at build time in vite.config.ts: true only for a Vercel
 * *production* build with VITE_SITE_INDEXABLE=true. Everywhere else
 * (local, preview deployments, the current test site) pages are noindex. */
declare const __SITE_INDEXABLE__: boolean;
