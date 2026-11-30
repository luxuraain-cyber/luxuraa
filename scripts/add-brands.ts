/**
 * Adds the user-provided list of luxury brands to the database.
 * Idempotent: skips brands whose slug already exists.
 *
 * Run with: bun run scripts/add-brands.ts
 */
import { db } from "../src/lib/db"

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

// User-provided list (deduped; existing brands Gucci/Hermes/Louis Vuitton
// are intentionally left in the array so the script skips them gracefully).
const BRANDS: Array<{ name: string; description: string }> = [
  { name: "A Bathing Ape", description: "Japanese streetwear icon known for bold camo prints and ape motifs." },
  { name: "Aldo", description: "Accessible luxury footwear and accessories with global appeal." },
  { name: "Alexander McQueen", description: "British fashion house celebrated for avant-garde tailoring and the signature skull motif." },
  { name: "Alexander Wang", description: "Downtown-cool aesthetic with edgy hardware and minimalist silhouettes." },
  { name: "Alo", description: "Premium activewear blending performance with luxury lifestyle." },
  { name: "Ami Paris", description: "Parisian casual-chic with the signature heart logo." },
  { name: "Balmain", description: "French couture house known for structured silhouettes and metallic hardware." },
  { name: "Bottega Veneta", description: "Italian craftsmanship icon famous for the intrecciato weave." },
  { name: "Bracelet", description: "Curated selection of luxury-inspired bracelets." },
  { name: "Brooch", description: "Statement brooches for elegant finishing touches." },
  { name: "Burberry", description: "British heritage brand renowned for the iconic trench coat and check pattern." },
  { name: "Calvin Klein", description: "American minimalism with clean lines and modern branding." },
  { name: "Cartier", description: "Master jeweler and watchmaker, the 'jeweler of kings.'" },
  { name: "Celine", description: "French luxury house known for understated Parisian elegance." },
  { name: "Chanel", description: "Timeless French luxury with the iconic quilted bag and interlocking-C logo." },
  { name: "Chloe", description: "Romantic Parisian bohemian femininity." },
  { name: "Christian Louboutin", description: "Iconic red-lacquered soles defining luxury footwear." },
  { name: "Coach", description: "American leather goods house blending heritage with modern design." },
  { name: "Diesel", description: "Italian denim-forward contemporary fashion." },
  { name: "Dior", description: "French couture excellence with the legendary Lady Dior." },
  { name: "Duffle Bags", description: "Spacious luxury-inspired duffle bags for travel and gym." },
  { name: "Essential", description: "Minimalist elevated essentials with understated luxury." },
  { name: "Fendi", description: "Italian luxury with the iconic Zucca print and Baguette bag." },
  { name: "Ferragamo", description: "Italian craftsmanship icon with the signature Gancini motif." },
  { name: "Gant", description: "American heritage sportswear with European polish." },
  { name: "Goyard", description: "Parisian trunk-maker with the iconic hand-painted chevron pattern." },
  { name: "Gucci", description: "Italian luxury with the iconic GG motif and horsebit hardware." },
  { name: "Hermes", description: "French artisan house famous for the Birkin and Kelly." },
  { name: "Jacob & Co", description: "High-jewelry watchmaking with bold, intricate designs." },
  { name: "Jacquemus", description: "Provence-inspired avant-garde minimalism." },
  { name: "Jimmy Choo", description: "Red-carpet footwear and accessories of choice." },
  { name: "Karl Lagerfeld", description: "Modern Parisian chic with the designer's iconic silhouette." },
  { name: "Loewe", description: "Spanish leather house with artisanal craft and the Puzzle bag." },
  { name: "Louis Vuitton", description: "French luxury house famous for the monogram canvas and trunk heritage." },
  { name: "Marc Jacobs", description: "Eclectic American luxury with playful sophistication." },
]

async function main() {
  console.log(`\n=== Adding ${BRANDS.length} brand entries (deduping by slug) ===\n`)

  let added = 0
  let skipped = 0
  const createdBrands: string[] = []

  for (const b of BRANDS) {
    const slug = slugify(b.name)
    if (!slug) {
      console.warn(`  ! Could not slugify "${b.name}", skipping`)
      continue
    }

    const existing = await db.brand.findUnique({ where: { slug } })
    if (existing) {
      console.log(`  • Skip  "${b.name}"  (slug "${slug}" already exists)`)
      skipped++
      continue
    }

    await db.brand.create({
      data: {
        name: b.name,
        slug,
        description: b.description,
      },
    })
    console.log(`  + Added "${b.name}"  →  ${slug}`)
    createdBrands.push(b.name)
    added++
  }

  const total = await db.brand.count()
  console.log(`\n=== Done ===`)
  console.log(`Added:    ${added}`)
  console.log(`Skipped:  ${skipped} (already existed)`)
  console.log(`Total brands in DB: ${total}`)
  if (createdBrands.length > 0) {
    console.log(`\nNewly created:`)
    createdBrands.forEach((n) => console.log(`   - ${n}`))
  }
}

main()
  .catch((e) => {
    console.error("Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
