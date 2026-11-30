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

  const existing = await db.subcategory.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: "Subcategory not found" }, { status: 404 })

  let slug = slugify(name) || `sub-${Date.now()}`
  if (slug !== existing.slug) {
    const conflict = await db.subcategory.findFirst({ where: { slug, id: { not: id } } })
    if (conflict) slug = `${slug}-${Date.now().toString(36)}`
  }

  const updated = await db.subcategory.update({ where: { id }, data: { name, slug } })
  return NextResponse.json({ id: updated.id, name: updated.name, slug: updated.slug })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const { id } = await params
  const existing = await db.subcategory.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Subcategory not found" }, { status: 404 })
  }

  // Products referencing this subcategory will have subcategoryId set to null (SetNull in schema)
  await db.subcategory.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
