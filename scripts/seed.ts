import { db } from "../src/lib/db"
import bcrypt from "bcryptjs"

type BrandSeed = {
  name: string
  slug: string
  description: string
}

type CategorySeed = {
  name: string
  slug: string
}

type ProductSeed = {
  name: string
  brandSlug: string
  categorySlug: string
  description: string
  price: number
  compareAtPrice: number
  images: string[]
  sizes: string[]
  colors: { name: string; hex: string }[]
  tags: string[]
  isFeatured: boolean
}

const BRANDS: BrandSeed[] = [
  {
    name: "Gucci",
    slug: "gucci",
    description:
      "Italian heritage maison founded in Florence in 1921. Gucci blends maximalist elegance with the iconic double-G motif, synonymous with quietly extravagant craftsmanship.",
  },
  {
    name: "Louis Vuitton",
    slug: "louis-vuitton",
    description:
      "The Parisian trunk-maker turned global icon. Louis Vuitton's monogram canvas is the most recognised signature in luxury, refined over 170 years of savoir-faire.",
  },
  {
    name: "Rolex",
    slug: "rolex",
    description:
      "Genevan horological excellence since 1905. Rolex crafts timepieces engineered for precision, durability and an unmistakable wrist presence that defines success.",
  },
  {
    name: "Prada",
    slug: "prada",
    description:
      "Milanese modernism with an intellectual edge. Prada reimagines nylon, leather and clean silhouettes into understated luxuries for the discerning minimalist.",
  },
  {
    name: "Balenciaga",
    slug: "balenciaga",
    description:
      "Cristóbal Balenciaga's architectural legacy reimagined for the streetwear age. Sculptural silhouettes, chunky sneakers and a bold, contemporary sensibility.",
  },
  {
    name: "Hermès",
    slug: "hermes",
    description:
      "The pinnacle of French leather craftsmanship since 1837. Hermès embodies timeless restraint, hand-stitched saddlery and the rarefied air of true luxury.",
  },
]

const CATEGORIES: CategorySeed[] = [
  { name: "Belts", slug: "belts" },
  { name: "Shoes", slug: "shoes" },
  { name: "Bags", slug: "bags" },
  { name: "Wallets", slug: "wallets" },
  { name: "T-Shirts", slug: "t-shirts" },
  { name: "Watches", slug: "watches" },
  { name: "Scarves", slug: "scarves" },
  { name: "Sunglasses", slug: "sunglasses" },
]

const IMG = {
  bags: [
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&q=80",
    "https://images.unsplash.com/photo-1566150905458-1bf1fc113f3d?w=800&q=80",
  ],
  shoes: [
    "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
    "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800&q=80",
    "https://images.unsplash.com/photo-1463100099-1625c67ee688?w=800&q=80",
  ],
  belts: [
    "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&q=80",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800&q=80",
  ],
  watches: [
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&q=80",
    "https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&q=80",
    "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&q=80",
  ],
  wallets: [
    "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80",
    "https://images.unsplash.com/photo-1601369851579-cc90f6f8d3b8?w=800&q=80",
  ],
  tshirts: [
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
  ],
  scarves: [
    "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80",
    "https://images.unsplash.com/photo-1606800052052-a08af0b13605?w=800&q=80",
  ],
  sunglasses: [
    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80",
    "https://images.unsplash.com/photo-1511499767150-a48a237f0087?w=800&q=80",
  ],
}

const SIZES = {
  belts: ["80cm", "85cm", "90cm", "95cm", "100cm"],
  shoes: ["40", "41", "42", "43", "44", "45"],
  bags: ["One Size"],
  wallets: ["One Size"],
  "t-shirts": ["S", "M", "L", "XL"],
  watches: ["40mm", "42mm"],
  scarves: ["One Size"],
  sunglasses: ["One Size"],
}

const COLOR_POOL = [
  { name: "Black", hex: "#000000" },
  { name: "Brown", hex: "#5C3A21" },
  { name: "Gold", hex: "#C9A961" },
  { name: "Red", hex: "#8B0000" },
  { name: "Navy", hex: "#1B2845" },
  { name: "Beige", hex: "#D4C5A0" },
  { name: "White", hex: "#F5F1E8" },
  { name: "Burgundy", hex: "#5C1A1B" },
]

const TAG_POOL = [
  "bestseller",
  "new arrival",
  "premium",
  "mirror quality",
  "hot",
  "trending",
  "limited",
]

function pick<T>(arr: T[], n: number): T[] {
  const copy = [...arr]
  const out: T[] = []
  for (let i = 0; i < n && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length)
    out.push(copy.splice(idx, 1)[0])
  }
  return out
}

function pickColors(n: number) {
  return pick(COLOR_POOL, n)
}

function pickTags(n: number) {
  return pick(TAG_POOL, n)
}

function compareAt(price: number): number {
  // 20-40% higher
  const pct = 20 + Math.floor(Math.random() * 21)
  return Math.round((price * (100 + pct)) / 100 / 10) * 10
}

function imageSet(category: string, n: number): string[] {
  return pick(IMG[category as keyof typeof IMG], n)
}

function buildProducts(): ProductSeed[] {
  const list: ProductSeed[] = []

  // Helper to push a product
  const add = (p: Omit<ProductSeed, "compareAtPrice">) =>
    list.push({ ...p, compareAtPrice: compareAt(p.price) })

  // ---- GUCCI (5) ----
  add({
    name: "Gucci GG Marmont Belt",
    brandSlug: "gucci",
    categorySlug: "belts",
    description:
      "Crafted with precision, this Gucci GG Marmont belt features the iconic antique gold double-G buckle on grained leather. A timeless accessory that elevates any ensemble. Premium first-copy quality with authentic detailing.",
    price: 2499,
    images: imageSet("belts", 3),
    sizes: SIZES.belts,
    colors: pickColors(2),
    tags: ["bestseller", "premium"],
    isFeatured: true,
  })
  add({
    name: "Gucci Ace Sneakers",
    brandSlug: "gucci",
    categorySlug: "shoes",
    description:
      "The legendary Gucci Ace low-top sneaker in white leather with signature green-and-red web stripe and gold bee embroidery. A contemporary classic engineered for everyday luxury.",
    price: 3999,
    images: imageSet("shoes", 4),
    sizes: SIZES.shoes,
    colors: pickColors(2),
    tags: ["new arrival", "hot"],
    isFeatured: false,
  })
  add({
    name: "Gucci Dionysus Shoulder Bag",
    brandSlug: "gucci",
    categorySlug: "bags",
    description:
      "The Gucci Dionysus bag with the signature tiger-head closure in antique gold. Structured GG Supreme canvas body with leather chain strap. A statement of timeless Gucci glamour.",
    price: 7999,
    images: imageSet("bags", 4),
    sizes: SIZES.bags,
    colors: pickColors(2),
    tags: ["mirror quality", "premium"],
    isFeatured: false,
  })
  add({
    name: "Gucci Leather Bifold Wallet",
    brandSlug: "gucci",
    categorySlug: "wallets",
    description:
      "Refined Gucci bifold wallet in embossed GG leather with eight card slots and a bill compartment. Discreet gold-tone hardware completes the look of authentic luxury.",
    price: 2499,
    images: imageSet("wallets", 2),
    sizes: SIZES.wallets,
    colors: pickColors(2),
    tags: ["bestseller"],
    isFeatured: false,
  })
  add({
    name: "Gucci Logo Cotton T-Shirt",
    brandSlug: "gucci",
    categorySlug: "t-shirts",
    description:
      "Gucci cotton jersey T-shirt with the house's archival retro logo print across the chest. Soft hand-feel and a relaxed silhouette for off-duty luxury.",
    price: 1499,
    images: imageSet("tshirts", 2),
    sizes: SIZES["t-shirts"],
    colors: pickColors(2),
    tags: ["trending"],
    isFeatured: false,
  })

  // ---- LOUIS VUITTON (5) ----
  add({
    name: "Louis Vuitton Neverfull MM",
    brandSlug: "louis-vuitton",
    categorySlug: "bags",
    description:
      "The Louis Vuitton Neverfull MM tote in classic monogram canvas. Spacious, lightweight and unmistakably LV — the everyday luxury icon, replicated with mirror-quality craftsmanship.",
    price: 8999,
    images: imageSet("bags", 4),
    sizes: SIZES.bags,
    colors: pickColors(2),
    tags: ["bestseller", "mirror quality"],
    isFeatured: true,
  })
  add({
    name: "Louis Vuitton Initiales Belt",
    brandSlug: "louis-vuitton",
    categorySlug: "belts",
    description:
      "Louis Vuitton Initiales reversible belt in monogram canvas and smooth calf leather. The gleaming LV buckle makes this an instantly recognisable statement piece.",
    price: 2999,
    images: imageSet("belts", 3),
    sizes: SIZES.belts,
    colors: pickColors(2),
    tags: ["premium"],
    isFeatured: false,
  })
  add({
    name: "Louis Vuitton Runner Tatic Sneaker",
    brandSlug: "louis-vuitton",
    categorySlug: "shoes",
    description:
      "Louis Vuitton Runner Tatic sneaker blending technical construction with refined monogram accents. TheLV-side detail and padded collar deliver sporty luxury at its finest.",
    price: 5499,
    images: imageSet("shoes", 4),
    sizes: SIZES.shoes,
    colors: pickColors(2),
    tags: ["new arrival", "hot"],
    isFeatured: false,
  })
  add({
    name: "Louis Vuitton Multiple Wallet",
    brandSlug: "louis-vuitton",
    categorySlug: "wallets",
    description:
      "Louis Vuitton Multiple compact wallet in Damier Graphite canvas with slim profile and nine card slots. Modern, practical and discreetly luxurious.",
    price: 2999,
    images: imageSet("wallets", 2),
    sizes: SIZES.wallets,
    colors: pickColors(2),
    tags: ["bestseller"],
    isFeatured: false,
  })
  add({
    name: "Louis Vuitton Silk Monogram Scarf",
    brandSlug: "louis-vuitton",
    categorySlug: "scarves",
    description:
      "A square silk twill scarf in the Louis Vuitton archive monogram print, hand-rolled edges finished in the maison's signature style. A refined finishing touch for any look.",
    price: 2499,
    images: imageSet("scarves", 2),
    sizes: SIZES.scarves,
    colors: pickColors(2),
    tags: ["limited"],
    isFeatured: false,
  })

  // ---- ROLEX (4) ----
  add({
    name: "Rolex Submariner Date",
    brandSlug: "rolex",
    categorySlug: "watches",
    description:
      "The legendary Rolex Submariner Date with black dial and Cerachrom bezel. A 40mm Oystersteel case housing automatic movement — the diving icon that defined an era. Mirror-quality replica with sweeping seconds.",
    price: 9999,
    images: imageSet("watches", 4),
    sizes: SIZES.watches,
    colors: pickColors(2),
    tags: ["bestseller", "mirror quality"],
    isFeatured: true,
  })
  add({
    name: "Rolex Datejust 41",
    brandSlug: "rolex",
    categorySlug: "watches",
    description:
      "The Rolex Datejust 41 with fluted bezel and Jubilee bracelet. A timeless dress watch with cyclops lens over the date. The ultimate symbol of refinement, replicated to exacting detail.",
    price: 11999,
    images: imageSet("watches", 4),
    sizes: SIZES.watches,
    colors: pickColors(2),
    tags: ["premium", "limited"],
    isFeatured: false,
  })
  add({
    name: "Rolex Daytona Chronograph",
    brandSlug: "rolex",
    categorySlug: "watches",
    description:
      "Rolex Cosmograph Daytona with white dial and three counter subdials. The racing chronograph that became a cult icon. Functional pushers and a tachymetric bezel complete the authentic feel.",
    price: 14999,
    images: imageSet("watches", 4),
    sizes: SIZES.watches,
    colors: pickColors(2),
    tags: ["hot", "mirror quality"],
    isFeatured: false,
  })
  add({
    name: "Rolex GMT-Master II",
    brandSlug: "rolex",
    categorySlug: "watches",
    description:
      "Rolex GMT-Master II with the iconic blue-and-black 'Batgirl' Cerachrom bezel. A traveller's watch with a 24-hour graduated rotatable bezel. Premium first-copy with automatic movement.",
    price: 12999,
    images: imageSet("watches", 4),
    sizes: SIZES.watches,
    colors: pickColors(2),
    tags: ["new arrival"],
    isFeatured: false,
  })

  // ---- PRADA (5) ----
  add({
    name: "Prada Re-Edition 2005 Nylon Bag",
    brandSlug: "prada",
    categorySlug: "bags",
    description:
      "The Prada Re-Edition 2005 in signature black nylon with detachable leather pouch. Minimalist, lightweight and endlessly cool — the 2000s icon reimagined for today.",
    price: 4999,
    images: imageSet("bags", 4),
    sizes: SIZES.bags,
    colors: pickColors(2),
    tags: ["bestseller", "trending"],
    isFeatured: true,
  })
  add({
    name: "Prada America's Cup Sneaker",
    brandSlug: "prada",
    categorySlug: "shoes",
    description:
      "Prada America's Cup sneaker in leather and Re-Nylon with the brand's signature red line on the sole. Sleek, sporty and unmistakably Milanese.",
    price: 4499,
    images: imageSet("shoes", 4),
    sizes: SIZES.shoes,
    colors: pickColors(2),
    tags: ["new arrival"],
    isFeatured: false,
  })
  add({
    name: "Prada Saffiano Bifold Wallet",
    brandSlug: "prada",
    categorySlug: "wallets",
    description:
      "Prada Saffiano leather bifold wallet with the metal triangle logo. Cross-grain leather is durable and elegant — a refined everyday essential.",
    price: 2999,
    images: imageSet("wallets", 2),
    sizes: SIZES.wallets,
    colors: pickColors(2),
    tags: ["premium"],
    isFeatured: false,
  })
  add({
    name: "Prada Logo T-Shirt",
    brandSlug: "prada",
    categorySlug: "t-shirts",
    description:
      "Prada cotton T-shirt with the brand's triangle logo emblem printed across the chest. A clean, contemporary staple of off-duty luxury.",
    price: 1299,
    images: imageSet("tshirts", 2),
    sizes: SIZES["t-shirts"],
    colors: pickColors(2),
    tags: ["hot"],
    isFeatured: false,
  })
  add({
    name: "Prada Symbole Sunglasses",
    brandSlug: "prada",
    categorySlug: "sunglasses",
    description:
      "Prada Symbole sunglasses with the maison's triangle logo on the temple. Bold acetate frame with gradient lenses — a statement of confident Italian design.",
    price: 2499,
    images: imageSet("sunglasses", 2),
    sizes: SIZES.sunglasses,
    colors: pickColors(2),
    tags: ["new arrival"],
    isFeatured: false,
  })

  // ---- BALENCIAGA (5) ----
  add({
    name: "Balenciaga Triple S Sneaker",
    brandSlug: "balenciaga",
    categorySlug: "shoes",
    description:
      "The Balenciaga Triple S — the chunky sneaker that defined an era. Layered sole, distressed mesh and leather upper with embossed logo. A streetwear statement in premium first-copy form.",
    price: 4999,
    images: imageSet("shoes", 4),
    sizes: SIZES.shoes,
    colors: pickColors(2),
    tags: ["bestseller", "hot"],
    isFeatured: true,
  })
  add({
    name: "Balenciaga Hourglass Small Bag",
    brandSlug: "balenciaga",
    categorySlug: "bags",
    description:
      "Balenciaga Hourglass bag with the sculptural 'B' hardware and curved silhouette. Premium coated leather replicates the structured architectural feel of the original.",
    price: 6499,
    images: imageSet("bags", 4),
    sizes: SIZES.bags,
    colors: pickColors(2),
    tags: ["new arrival", "premium"],
    isFeatured: false,
  })
  add({
    name: "Balenciaga Logo Belt",
    brandSlug: "balenciaga",
    categorySlug: "belts",
    description:
      "Balenciaga BB logo belt in distressed-style leather with bold gold-tone buckle. A streetwear-luxe staple that elevates denim and tailoring alike.",
    price: 1999,
    images: imageSet("belts", 3),
    sizes: SIZES.belts,
    colors: pickColors(2),
    tags: ["trending"],
    isFeatured: false,
  })
  add({
    name: "Balenciaga Logo T-Shirt",
    brandSlug: "balenciaga",
    categorySlug: "t-shirts",
    description:
      "Balenciaga oversized cotton T-shirt with the brand's stark all-caps logo print. Relaxed drop-shoulder fit for a contemporary streetwear silhouette.",
    price: 1799,
    images: imageSet("tshirts", 2),
    sizes: SIZES["t-shirts"],
    colors: pickColors(2),
    tags: ["bestseller"],
    isFeatured: false,
  })
  add({
    name: "Balenciaga Shield Sunglasses",
    brandSlug: "balenciaga",
    categorySlug: "sunglasses",
    description:
      "Balenciaga shield sunglasses with a single-piece wraparound lens and embossed logo temples. A bold, futuristic statement piece for the confident wearer.",
    price: 2999,
    images: imageSet("sunglasses", 2),
    sizes: SIZES.sunglasses,
    colors: pickColors(2),
    tags: ["limited"],
    isFeatured: false,
  })

  // ---- HERMÈS (5) ----
  add({
    name: "Hermès Birkin 30",
    brandSlug: "hermes",
    categorySlug: "bags",
    description:
      "The Hermès Birkin 30 in Togo leather with gold-tone hardware and saddle-stitched top handles. The most coveted handbag in the world — replicated with mirror-quality craftsmanship and authentic structure.",
    price: 12999,
    images: imageSet("bags", 4),
    sizes: SIZES.bags,
    colors: pickColors(3),
    tags: ["bestseller", "mirror quality", "limited"],
    isFeatured: true,
  })
  add({
    name: "Hermès H Buckle Belt",
    brandSlug: "hermes",
    categorySlug: "belts",
    description:
      "Hermès reversible H-buckle belt in Epsom leather and smooth calf. The gleaming enamel-and-metal H buckle is instantly recognisable — the quiet statement of true luxury.",
    price: 3499,
    images: imageSet("belts", 3),
    sizes: SIZES.belts,
    colors: pickColors(2),
    tags: ["premium"],
    isFeatured: false,
  })
  add({
    name: "Hermès Kelly Wallet",
    brandSlug: "hermes",
    categorySlug: "wallets",
    description:
      "Hermès Kelly long wallet in Epsom leather with the signature Kelly-lock closure. Sleek, structured and discreetly luxurious — an everyday heirloom in first-copy form.",
    price: 4999,
    images: imageSet("wallets", 2),
    sizes: SIZES.wallets,
    colors: pickColors(2),
    tags: ["limited", "mirror quality"],
    isFeatured: false,
  })
  add({
    name: "Hermès Twilly Silk Scarf",
    brandSlug: "hermes",
    categorySlug: "scarves",
    description:
      "Hermès Twilly silk scarf in vibrant house prints — designed to wrap around a bag handle or be worn as a necklace. A small piece of Hermès artistry, finished with authentic rolled edges.",
    price: 1899,
    images: imageSet("scarves", 2),
    sizes: SIZES.scarves,
    colors: pickColors(3),
    tags: ["bestseller", "trending"],
    isFeatured: false,
  })
  add({
    name: "Hermès Slim d'Hermès Watch",
    brandSlug: "hermes",
    categorySlug: "watches",
    description:
      "Hermès Slim d'Hermès watch with ultra-thin case and minimalist dial. A quietly sophisticated dress watch that lets the craftsmanship speak. Premium first-copy with sweeping movement.",
    price: 8999,
    images: imageSet("watches", 4),
    sizes: SIZES.watches,
    colors: pickColors(2),
    tags: ["new arrival", "premium"],
    isFeatured: false,
  })

  return list
}

async function main() {
  console.log("Seeding Luxuraa...")

  // Admin user
  const passwordHash = await bcrypt.hash("luxuraa123", 10)
  const adminEmail = "admin@luxuraa.in"
  const existing = await db.user.findUnique({ where: { email: adminEmail } })
  if (existing) {
    await db.user.update({
      where: { email: adminEmail },
      data: { password: passwordHash, role: "admin", name: "Luxuraa Admin" },
    })
    console.log(`Admin user updated: ${adminEmail}`)
  } else {
    await db.user.create({
      data: {
        email: adminEmail,
        password: passwordHash,
        role: "admin",
        name: "Luxuraa Admin",
      },
    })
    console.log(`Admin user created: ${adminEmail}`)
  }

  // Brands
  for (const b of BRANDS) {
    const existing = await db.brand.findUnique({ where: { slug: b.slug } })
    if (existing) {
      await db.brand.update({
        where: { slug: b.slug },
        data: { name: b.name, description: b.description },
      })
    } else {
      await db.brand.create({ data: b })
    }
  }
  console.log(`Brands synced: ${BRANDS.length}`)

  // Categories
  for (const c of CATEGORIES) {
    const existing = await db.category.findUnique({ where: { slug: c.slug } })
    if (!existing) {
      await db.category.create({ data: c })
    }
  }
  console.log(`Categories synced: ${CATEGORIES.length}`)

  // Products — wipe existing first for clean re-seed
  await db.product.deleteMany({})
  console.log("Cleared existing products")

  const products = buildProducts()
  for (const p of products) {
    const brand = await db.brand.findUnique({ where: { slug: p.brandSlug } })
    const category = await db.category.findUnique({
      where: { slug: p.categorySlug },
    })
    if (!brand || !category) {
      console.warn(`Skipping ${p.name}: brand/category not found`)
      continue
    }
    const baseSlug =
      p.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
    await db.product.create({
      data: {
        name: p.name,
        slug,
        brandId: brand.id,
        categoryId: category.id,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        images: JSON.stringify(p.images),
        sizes: JSON.stringify(p.sizes),
        colors: JSON.stringify(p.colors),
        tags: JSON.stringify(p.tags),
        isFeatured: p.isFeatured,
        isActive: true,
      },
    })
  }
  console.log(`Products created: ${products.length}`)

  const featured = products.filter((p) => p.isFeatured).length
  console.log(`Featured products: ${featured}`)

  // Final summary
  const counts = {
    users: await db.user.count(),
    brands: await db.brand.count(),
    categories: await db.category.count(),
    products: await db.product.count(),
    featured: await db.product.count({ where: { isFeatured: true } }),
  }
  console.log("=== SUMMARY ===")
  console.log(JSON.stringify(counts, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
