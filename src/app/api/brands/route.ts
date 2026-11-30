import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export const revalidate = 300

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categorySlug = searchParams.get("category")

    if (categorySlug) {
      const category = await db.category.findUnique({ where: { slug: categorySlug } })
      if (!category) return NextResponse.json([])
      const brands = await db.brand.findMany({
        where: { products: { some: { isActive: true, categoryId: category.id } } },
        include: { _count: { select: { products: { where: { isActive: true, categoryId: category.id } } } } },
        orderBy: { name: "asc" },
      })
      const res = NextResponse.json(brands.map((b) => ({
        id: b.id, name: b.name, slug: b.slug, description: b.description, logoUrl: b.logoUrl, productCount: b._count.products,
      })))
      res.headers.set("Cache-Control", "s-maxage=300, stale-while-revalidate=600")
      return res
    }

    const brands = await db.brand.findMany({
      include: { _count: { select: { products: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    })
    const res = NextResponse.json(brands.map((b) => ({
      id: b.id, name: b.name, slug: b.slug, description: b.description, logoUrl: b.logoUrl, productCount: b._count.products,
    })))
    res.headers.set("Cache-Control", "s-maxage=300, stale-while-revalidate=600")
    return res
  } catch {
    return NextResponse.json([])
  }
}
