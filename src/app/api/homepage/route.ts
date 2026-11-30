import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/products"

export const revalidate = 60

export async function GET() {
  try {
    const [brands, categories, subcategories, featured, newArrivals] = await Promise.all([
      db.brand.findMany({
        include: { _count: { select: { products: { where: { isActive: true } } } } },
        orderBy: { name: "asc" },
      }),
      db.category.findMany({
        include: { _count: { select: { products: { where: { isActive: true } } } } },
        orderBy: { name: "asc" },
      }),
      db.subcategory.findMany({
        include: { _count: { select: { products: { where: { isActive: true } } } } },
        orderBy: { name: "asc" },
      }),
      db.product.findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { brand: true, category: true },
      }),
      db.product.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { brand: true, category: true },
      }),
    ])

    const res = NextResponse.json({
      brands: brands.map((b) => ({
        id: b.id, name: b.name, slug: b.slug,
        description: b.description, logoUrl: b.logoUrl,
        productCount: b._count.products,
      })),
      categories: categories.map((c) => ({
        id: c.id, name: c.name, slug: c.slug,
        productCount: c._count.products,
      })),
      subcategories: subcategories.map((s) => ({
        id: s.id, name: s.name, slug: s.slug,
        categoryId: s.categoryId,
        productCount: s._count.products,
      })),
      featured: featured.map(serializeProduct),
      newArrivals: newArrivals.map(serializeProduct),
    })

    res.headers.set("Cache-Control", "s-maxage=300, stale-while-revalidate=600")
    return res
  } catch {
    return NextResponse.json({ brands: [], categories: [], subcategories: [], featured: [], newArrivals: [] })
  }
}
