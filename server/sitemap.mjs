import { PUBLIC_SITE, escapeHtml, absoluteUrl } from "./public-site.mjs"

export function buildSitemapXml(products = [], origin = PUBLIC_SITE.origin) {
  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: absoluteUrl("/", origin), changefreq: "weekly", priority: "1.0" },
    { loc: absoluteUrl("/products", origin), changefreq: "daily", priority: "0.9" },
    { loc: absoluteUrl("/legal", origin), changefreq: "yearly", priority: "0.3" }
  ]
  for (const product of products) {
    if (!product?.id || product.status !== "published") continue
    urls.push({
      loc: absoluteUrl(`/pieces/${encodeURIComponent(product.id)}`, origin),
      changefreq: "weekly",
      priority: "0.8"
    })
  }
  const body = urls
    .map(
      entry =>
        `  <url><loc>${escapeHtml(entry.loc)}</loc><lastmod>${today}</lastmod><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`
    )
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}
