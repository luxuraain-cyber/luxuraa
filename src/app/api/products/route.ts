import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/products"

export const revalidate = 60

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const brand = url.searchParams.get("brand")
    const category = url.searchParams.get("category")
    const q = url.searchParams.get("q")?.trim()
    const tag = url.searchParams.get("tag")?.trim()
    const featured = url.searchParams.get("featured")
    const gender = url.searchParams.get("gender")
    const subcategory = url.searchParams.get("subcategory")
    const priceMin = url.searchParams.get("priceMin")
    const priceMax = url.searchParams.get("priceMax")
    const color = url.searchParams.get("color")?.trim()
    const sort = url.searchParams.get("sort") ?? "newest"
    const limit = Math.min(Number(url.searchParams.get("limit") ?? 24), 100)
    const offset = Math.max(Number(url.searchParams.get("offset") ?? 0), 0)

    const where: Prisma.ProductWhereInput = { isActive: true }
    if (brand) where.brand = { slug: brand }
    const andConditions: Prisma.ProductWhereInput[] = []
    if (category) {
      andConditions.push({
        OR: [
          { category: { slug: category } },
          { additionalCategories: { contains: category } },
        ],
      })
    }
    if (featured === "true") where.isFeatured = true
    if (gender && ["men", "women", "unisex"].includes(gender)) where.gender = gender
    if (subcategory) {
      andConditions.push({
        OR: [
          { subcategory: { slug: subcategory } },
          { additionalSubcategories: { contains: subcategory } },
        ],
      })
    }
    if (andConditions.length > 0) where.AND = andConditions
    if (priceMin || priceMax) {
      where.price = {}
      if (priceMin) (where.price as any).gte = Number(priceMin)
      if (priceMax) (where.price as any).lte = Number(priceMax)
    }
    if (color) where.colors = { contains: color }
    if (tag) where.tags = { contains: tag }
    if (q && q.length > 0) {
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { tags: { contains: q } },
        { brand: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ]
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === "price-asc" ? { price: "asc" }
      : sort === "price-desc" ? { price: "desc" }
      : { createdAt: "desc" }

    const [items, total] = await Promise.all([
      db.product.findMany({ where, orderBy, take: limit, skip: offset, include: { brand: true, category: true } }),
      db.product.count({ where }),
    ])

    const res = NextResponse.json({ items: items.map(serializeProduct), total })
    res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300")
    return res
  } catch {
    return NextResponse.json({ items: [], total: 0 })
  }
}
