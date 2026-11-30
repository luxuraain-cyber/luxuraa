import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { slugify } from "@/lib/products"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const { id } = await params
  let body: { name?: string }
  try { body = await req.json() } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const name = (body.name ?? "").trim()
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 })

  const existing = await db.category.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: "Category not found" }, { status: 404 })

  // Generate new slug, handle collision
  let slug = slugify(name) || `cat-${Date.now()}`
  if (slug !== existing.slug) {
    const conflict = await db.category.findFirst({ where: { slug, id: { not: id } } })
    if (conflict) slug = `${slug}-${Date.now().toString(36)}`
  }

  const updated = await db.category.update({ where: { id }, data: { name, slug } })
  return NextResponse.json({ id: updated.id, name: updated.name, slug: updated.slug })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const { id } = await params
  const existing = await db.category.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 })
  }

  // Check if any products use this category
  const productCount = await db.product.count({ where: { categoryId: id } })
  if (productCount > 0) {
    return NextResponse.json(
      { error: `Cannot delete: ${productCount} products are using this category. Remove or reassign them first.` },
      { status: 409 }
    )
  }

  // Delete all subcategories under this category first
  await db.subcategory.deleteMany({ where: { categoryId: id } })
  await db.category.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
