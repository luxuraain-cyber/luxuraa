import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { serializeProduct, slugify, randomSuffix } from "@/lib/products"

export async function GET() {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { brand: true, category: true },
    take: 200,
  })

  return NextResponse.json({
    items: products.map(serializeProduct),
    total: products.length,
  })
}

export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  let body: {
    name?: string
    brandId?: string
    categoryId?: string
    description?: string
    price?: number
    compareAtPrice?: number | null
    originalBoxPrice?: number | null
    gender?: string
    subcategoryId?: string | null
    additionalCategories?: string[]
    additionalSubcategories?: string[]
    images?: string[]
    sizes?: string[]
    colors?: { name: string; hex: string }[]
    tags?: string[]
    isFeatured?: boolean
    isActive?: boolean
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const name = (body.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }
  if (!body.brandId || !body.categoryId) {
    return NextResponse.json(
      { error: "Brand and category are required" },
      { status: 400 }
    )
  }
  const price = Number(body.price)
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 })
  }

  const brand = await db.brand.findUnique({ where: { id: body.brandId } })
  const category = await db.category.findUnique({
    where: { id: body.categoryId },
  })
  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 400 })
  }
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 400 })
  }

  // slug with collision check
  const baseSlug = slugify(name) || `product-${Date.now()}`
  let slug = baseSlug
  const existing = await db.product.findUnique({ where: { slug } })
  if (existing) {
    slug = `${baseSlug}-${randomSuffix(4)}`
  }

  const product = await db.product.create({
    data: {
      name,
      slug,
      brandId: brand.id,
      categoryId: category.id,
      description: body.description?.trim() || null,
      price,
      compareAtPrice:
        body.compareAtPrice != null ? Number(body.compareAtPrice) : null,
      originalBoxPrice:
        body.originalBoxPrice != null ? Number(body.originalBoxPrice) : null,
      gender: body.gender ?? "unisex",
      subcategoryId: body.subcategoryId || null,
      additionalCategories: JSON.stringify(body.additionalCategories ?? []),
      additionalSubcategories: JSON.stringify(body.additionalSubcategories ?? []),
      images: JSON.stringify(body.images ?? []),
      sizes: JSON.stringify(body.sizes ?? []),
      colors: JSON.stringify(body.colors ?? []),
      tags: JSON.stringify(body.tags ?? []),
      isFeatured: !!body.isFeatured,
      isActive: body.isActive !== false,
    },
    include: { brand: true, category: true },
  })

  return NextResponse.json(serializeProduct(product), { status: 201 })
}
