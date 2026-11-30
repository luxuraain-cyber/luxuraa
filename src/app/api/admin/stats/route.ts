import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { serializeProduct } from "@/lib/products"

export async function GET() {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const [
    totalProducts,
    totalBrands,
    totalCategories,
    featuredCount,
    activeCount,
    recentProducts,
  ] = await Promise.all([
    db.product.count(),
    db.brand.count(),
    db.category.count(),
    db.product.count({ where: { isFeatured: true } }),
    db.product.count({ where: { isActive: true } }),
    db.product.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { brand: true, category: true },
    }),
  ])

  return NextResponse.json({
    totalProducts,
    totalBrands,
    totalCategories,
    featuredCount,
    activeCount,
    recentProducts: recentProducts.map(serializeProduct),
  })
}
