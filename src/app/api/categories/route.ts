import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export const revalidate = 300

export async function GET() {
  try {
    const categories = await db.category.findMany({
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
      orderBy: { name: "asc" },
    })
    const res = NextResponse.json(
      categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        productCount: c._count.products,
      }))
    )
    res.headers.set("Cache-Control", "s-maxage=300, stale-while-revalidate=600")
    return res
  } catch {
    return NextResponse.json([])
  }
}
