// Vercel serverless function behind /sitemap.xml (see vercel.json).
// Lists only public pages: the home page, explore, the category pages, and
// accepted projects with their visible products. Uses the public anon key,
// so row-level security already hides anything not public.
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

function xmlEscape(value) {
  return String(value).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);
}

async function query(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
}

export async function buildSitemap(siteUrl) {
  const [projects, products, categories] = await Promise.all([
    query("projects?select=id,slug,updated_at,joined_at&status=eq.accepted"),
    query("products?select=id,project_id,created_at,updated_at&is_hidden=eq.false"),
    query("categories?select=id&parent_id=is.null"),
  ]);
  const slugById = new Map(projects.map((p) => [p.id, p.slug]));
  const urls = [
    { loc: `${siteUrl}/`, priority: "1.0" },
    { loc: `${siteUrl}/explore`, priority: "0.8" },
    ...categories.map((c) => ({ loc: `${siteUrl}/category/${encodeURIComponent(c.id)}`, priority: "0.6" })),
    ...projects.map((p) => ({
      loc: `${siteUrl}/shop/${encodeURIComponent(p.slug)}`,
      lastmod: (p.updated_at ?? p.joined_at ?? "").slice(0, 10),
      priority: "0.8",
    })),
    ...products
      .filter((p) => slugById.has(p.project_id))
      .map((p) => ({
        loc: `${siteUrl}/shop/${encodeURIComponent(slugById.get(p.project_id))}/product/${encodeURIComponent(p.id)}`,
        lastmod: (p.updated_at ?? p.created_at ?? "").slice(0, 10),
        priority: "0.7",
      })),
  ];
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<priority>${u.priority}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export default async function handler(req, res) {
  const configured = (process.env.VITE_SITE_URL || "").replace(/\/+$/, "");
  const siteUrl = configured || `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  try {
    const xml = await buildSitemap(siteUrl);
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).send(xml);
  } catch {
    res.status(503).setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send("sitemap temporarily unavailable");
  }
}
