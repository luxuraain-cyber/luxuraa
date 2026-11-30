import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { serializeProduct, slugify, randomSuffix } from "@/lib/products"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  const { id } = await params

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

  const existing = await db.product.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }

  const name = (body.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  if (body.brandId && body.brandId !== existing.brandId) {
    const b = await db.brand.findUnique({ where: { id: body.brandId } })
    if (!b) {
      return NextResponse.json({ error: "Brand not found" }, { status: 400 })
    }
  }
  if (body.categoryId && body.categoryId !== existing.categoryId) {
    const c = await db.category.findUnique({ where: { id: body.categoryId } })
    if (!c) {
      return NextResponse.json({ error: "Category not found" }, { status: 400 })
    }
  }

  const price = Number(body.price)
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 })
  }

  // Re-slug only if name changed and slug conflicts
  const newBaseSlug = slugify(name)
  let slug = existing.slug
  if (newBaseSlug && newBaseSlug !== existing.slug) {
    const candidate = newBaseSlug
    const conflict = await db.product.findFirst({
      where: { slug: candidate, id: { not: id } },
    })
    slug = conflict ? `${candidate}-${randomSuffix(4)}` : candidate
  }

  const product = await db.product.update({
    where: { id },
    data: {
      name,
      slug,
      brandId: body.brandId ?? existing.brandId,
      categoryId: body.categoryId ?? existing.categoryId,
      description: body.description?.trim() || null,
      price,
      compareAtPrice:
        body.compareAtPrice != null ? Number(body.compareAtPrice) : null,
      originalBoxPrice:
        body.originalBoxPrice != null ? Number(body.originalBoxPrice) : null,
      gender: body.gender ?? existing.gender,
      subcategoryId: body.subcategoryId ?? existing.subcategoryId,
      additionalCategories: JSON.stringify(body.additionalCategories ?? JSON.parse(existing.additionalCategories || "[]")),
      additionalSubcategories: JSON.stringify(body.additionalSubcategories ?? JSON.parse(existing.additionalSubcategories || "[]")),
      images: JSON.stringify(body.images ?? []),
      sizes: JSON.stringify(body.sizes ?? []),
      colors: JSON.stringify(body.colors ?? []),
      tags: JSON.stringify(body.tags ?? []),
      isFeatured: !!body.isFeatured,
      isActive: body.isActive !== false,
    },
    include: { brand: true, category: true },
  })

  return NextResponse.json(serializeProduct(product))
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  const { id } = await params
  const existing = await db.product.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }
  await db.product.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
