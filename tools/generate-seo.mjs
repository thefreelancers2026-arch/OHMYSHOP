import fs from "node:fs"
import path from "node:path"
import { buildSitemapXml } from "../server/sitemap.mjs"

const root = process.cwd()
const site = JSON.parse(fs.readFileSync(path.join(root, "public-site.json"), "utf8"))
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8"))

fs.writeFileSync(path.join(root, "sitemap.xml"), buildSitemapXml(products, site.origin))
fs.writeFileSync(
  path.join(root, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin.html\nSitemap: ${site.origin}/sitemap.xml\n`
)
console.log("Generated sitemap.xml and robots.txt.")
