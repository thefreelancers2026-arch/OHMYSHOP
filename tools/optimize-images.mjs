import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const root = process.cwd()
const artifactDir = "C:/Users/avina/.gemini/antigravity/brain/53f3f4d1-89d1-414c-b166-a9eae8987f4a"

const outHero = path.join(root, "images/optimized/hero")
const outProducts = path.join(root, "images/optimized/products")
const outStory = path.join(root, "images/optimized/story")
for (const dir of [outHero, outProducts, outStory]) fs.mkdirSync(dir, { recursive: true })

const findArtifact = (prefix) => {
  const matches = fs.readdirSync(artifactDir).filter(f => f.startsWith(prefix) && /\.(jpe?g|png|webp)$/i.test(f)).sort()
  if (!matches.length) throw new Error(`Missing generated image matching prefix: ${prefix}`)
  return path.join(artifactDir, matches[matches.length - 1])
}

async function run() {
  // Hero images
  await sharp(findArtifact("hero_desktop_"))
    .resize(1600, 900, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(path.join(outHero, "hero-desktop.webp"))

  await sharp(findArtifact("hero_mobile_"))
    .resize(900, 1200, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(path.join(outHero, "hero-mobile.webp"))

  // 9 cohesive product studio images
  const productMap = [
    ["molten-hoops", "molten_hoops_"],
    ["pearl-drop-studs", "pearl_drop_studs_"],
    ["pearl-gold-duo", "pearl_gold_duo_"],
    ["hammered-cuff", "hammered_cuff_"],
    ["stone-bangle-set", "stone_bangle_set_"],
    ["baroque-signet-ring", "baroque_signet_ring_"],
    ["kundan-statement-set", "kundan_statement_set_"],
    ["gilded-hair-comb", "gilded_hair_comb_"],
    ["layered-waist-chain", "layered_waist_chain_"]
  ]

  for (const [slug, prefix] of productMap) {
    const src = findArtifact(prefix)
    await sharp(src)
      .resize(1200, 1200, { fit: "cover" })
      .webp({ quality: 84 })
      .toFile(path.join(outProducts, `${slug}.webp`))
    await sharp(src)
      .resize(320, 320, { fit: "cover" })
      .webp({ quality: 78 })
      .toFile(path.join(outProducts, `${slug}-thumb.webp`))
  }

  // Story images (2 bespoke + 3 cohesive macro detail crops until image quota resets)
  await sharp(findArtifact("story_01_curate_"))
    .resize(1200, 800, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(path.join(outStory, "story-01-curate.webp"))

  await sharp(findArtifact("story_02_select_"))
    .resize(1200, 800, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(path.join(outStory, "story-02-select.webp"))

  // Macro detail crops from our cohesive luxury jewellery shoot for steps 03, 04, 05
  await sharp(findArtifact("kundan_statement_set_"))
    .resize(1200, 800, { fit: "cover", position: "center" })
    .webp({ quality: 82 })
    .toFile(path.join(outStory, "story-03-finish.webp"))

  await sharp(findArtifact("gilded_hair_comb_"))
    .resize(1200, 800, { fit: "cover", position: "center" })
    .webp({ quality: 82 })
    .toFile(path.join(outStory, "story-04-pack.webp"))

  await sharp(findArtifact("hero_desktop_"))
    .resize(1200, 800, { fit: "cover", position: "right" })
    .webp({ quality: 82 })
    .toFile(path.join(outStory, "story-05-deliver.webp"))

  console.log("Optimized hero, 9 product pairs (full + thumb), and 5 story WebP images.")
}

run().catch(err => { console.error(err); process.exit(1) })
