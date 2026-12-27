import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const dist = path.join(root, "dist")

fs.rmSync(dist, { recursive: true, force: true })
fs.mkdirSync(dist, { recursive: true })

const files = [
  "index.html", "products.html", "legal.html", "404.html", "admin.html",
  "styles.css", "hero.css", "craft.css", "request-flow.css", "piece-page.css", "admin.css",
  "site-config.js", "catalog-data.js", "catalog.js", "request-flow.js", "script.js",
  "manifest.json", "robots.txt", "sitemap.xml"
]
for (const file of files) {
  const src = path.join(root, file)
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, file))
}

const dirs = ["assets/react", "images/optimized"]
for (const dir of dirs) {
  const src = path.join(root, dir)
  if (fs.existsSync(src)) fs.cpSync(src, path.join(dist, dir), { recursive: true })
}

fs.writeFileSync(
  path.join(dist, "_headers"),
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Strict-Transport-Security: max-age=31536000\n\n/admin\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow\n\n/admin.html\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow\n\n/images/optimized/*\n  Cache-Control: public, max-age=31536000, immutable\n`
)

fs.writeFileSync(
  path.join(dist, "_redirects"),
  `/products.html /products 301\n/legal.html /legal 301\n`
)

console.log("Built clean production output in dist/.")
