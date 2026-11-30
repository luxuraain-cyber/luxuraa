/**
 * Seeds common subcategories for each existing category.
 * Run with: LUXURAA_DATABASE_URL="..." bun run scripts/seed-subcategories.ts
 */
import { db } from "../src/lib/db"

function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-")
}

const SUBCATEGORIES: Record<string, string[]> = {
  bags: ["Wallets", "Ladies Bags", "Trolley Bags", "Backpacks", "Duffle Bags", "Messenger Bags", "Tote Bags", "Clutch Bags"],
  shoes: ["Sneakers", "Heels", "Loafers", "Boots", "Flats", "Formal Shoes", "Sandals"],
  belts: ["Men's Belts", "Women's Belts", "Reversible Belts"],
  wallets: ["Men's Wallets", "Women's Wallets", "Card Holders", "Long Wallets"],
  "t-shirts": ["Men's T-Shirts", "Women's T-Shirts", "Polo Shirts", "Hoodies", "Sweatshirts"],
  watches: ["Men's Watches", "Women's Watches", "Chronograph", "Diving Watches", "Automatic Watches"],
  scarves: ["Silk Scarves", "Stoles", "Ponchos", "Winter Scarves"],
  sunglasses: ["Men's Sunglasses", "Women's Sunglasses", "Aviator", "Wayfarer", "Cat Eye", "Optical Frames"],
}

async function main() {
  console.log("\n=== Seeding subcategories ===\n")
  let added = 0
  let skipped = 0

  for (const [catSlug, subNames] of Object.entries(SUBCATEGORIES)) {
    const category = await db.category.findUnique({ where: { slug: catSlug } })
    if (!category) {
      console.log(`  ! Category "${catSlug}" not found, skipping`)
      continue
    }
    for (const name of subNames) {
      const slug = slugify(name)
      const existing = await db.subcategory.findUnique({ where: { slug } })
      if (existing) {
        console.log(`  • Skip  "${name}" (already exists)`)
        skipped++
        continue
      }
      await db.subcategory.create({
        data: { name, slug, categoryId: category.id },
      })
      console.log(`  + Added "${name}" under ${category.name}`)
      added++
    }
  }

  const total = await db.subcategory.count()
  console.log(`\n=== Done ===`)
  console.log(`Added: ${added} | Skipped: ${skipped} | Total subcategories: ${total}`)
}

main()
  .catch((e) => { console.error("Failed:", e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
