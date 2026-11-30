import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/products"

export const revalidate = 60

function looksLikeCuid(s: string): boolean {
  return /^c[a-z0-9]{20,}$/i.test(s)
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: param } = await params
    const where = looksLikeCuid(param) ? { id: param } : { slug: param }

    const product = await db.product.findFirst({
      where: { ...where, isActive: true },
      include: { brand: true, category: true },
    })

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const related = await db.product.findMany({
      where: {
        isActive: true,
        id: { not: product.id },
        OR: [{ brandId: product.brandId }, { categoryId: product.categoryId }],
      },
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { brand: true, category: true },
    })

    const res = NextResponse.json({
      ...serializeProduct(product),
      related: related.map(serializeProduct),
    })
    res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300")
    return res
  } catch {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }
}
