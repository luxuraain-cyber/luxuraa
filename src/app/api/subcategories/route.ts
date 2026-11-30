import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export const revalidate = 300

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const categorySlug = searchParams.get("category")
    const where = categorySlug ? { category: { slug: categorySlug } } : {}
    const subs = await db.subcategory.findMany({
      where,
      orderBy: { name: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    })
    const res = NextResponse.json(subs.map((s) => ({
      id: s.id, name: s.name, slug: s.slug, categoryId: s.categoryId, productCount: s._count.products,
    })))
    res.headers.set("Cache-Control", "s-maxage=300, stale-while-revalidate=600")
    return res
  } catch {
    return NextResponse.json([])
  }
}
