import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Pages that must never be indexed, whatever the environment.
const PRIVATE_PATHS = ['/dashboard', '/admin', '/account', '/login', '/reset-password', '/join']

/** robots meta + robots.txt, decided per build environment.
 * Indexing is ON only when both are true:
 *  - Vercel production build (VERCEL_ENV=production — never preview/dev/local)
 *  - VITE_SITE_INDEXABLE=true set in the Vercel project's Production env vars
 * Until the official launch, leave VITE_SITE_INDEXABLE unset: everything
 * stays noindex and robots.txt disallows the whole site. */
function seoEnvironment(indexable: boolean, siteUrl: string): Plugin {
  return {
    name: 'qarrib-seo-environment',
    transformIndexHtml(html) {
      // Link-preview crawlers need an absolute image URL.
      if (siteUrl) html = html.replaceAll('content="/og-image.jpg"', `content="${siteUrl}/og-image.jpg"`)
      return html.replace(
        /<meta name="robots" content="[^"]*" \/>/,
        `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, nofollow'}" />`,
      )
    },
    generateBundle() {
      const lines = indexable
        ? ['User-agent: *', 'Allow: /', ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`), ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : [])]
        : ['# Test / preview environment: not for indexing.', 'User-agent: *', 'Disallow: /']
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: lines.join('\n') + '\n' })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const indexable = env.VITE_SITE_INDEXABLE === 'true' && process.env.VERCEL_ENV === 'production'
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '')

  return {
    plugins: [react(), tailwindcss(), seoEnvironment(indexable, siteUrl)],
    define: {
      __SITE_INDEXABLE__: JSON.stringify(indexable),
    },
    server: {
      allowedHosts: true,
    },
  }
})
