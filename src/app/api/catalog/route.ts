import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/products"

// Returns ALL active products in one cached call.
// BrandPage / CategoryPage filter this client-side instead of making
// separate slow dynamic API calls per brand/category.
export const revalidate = 60

export async function GET() {
  try {
    const products = await db.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      include: { brand: true, category: true, subcategory: true },
    })

    const res = NextResponse.json(products.map(serializeProduct))
    res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300")
    return res
  } catch {
    return NextResponse.json([])
  }
}
