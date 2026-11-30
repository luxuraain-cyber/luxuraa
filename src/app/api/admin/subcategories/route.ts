import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { slugify } from "@/lib/products"

export async function GET() {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const subs = await db.subcategory.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: {} } },
      category: { select: { name: true, slug: true } },
    },
  })
  return NextResponse.json(
    subs.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      categoryId: s.categoryId,
      categoryName: s.category?.name ?? "",
      productCount: s._count.products,
    }))
  )
}

export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  let body: { name?: string; categoryId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const name = (body.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }
  if (!body.categoryId) {
    return NextResponse.json({ error: "Category is required" }, { status: 400 })
  }

  const category = await db.category.findUnique({ where: { id: body.categoryId } })
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 400 })
  }

  const slug = slugify(name) || `sub-${Date.now()}`
  const existing = await db.subcategory.findUnique({ where: { slug } })
  const finalSlug = existing ? `${slug}-${Date.now().toString(36)}` : slug

  // Check for name collision within the same category (composite unique)
  const existingName = await db.subcategory.findFirst({
    where: { name, categoryId: category.id },
  })
  if (existingName) {
    return NextResponse.json(
      { error: `A subcategory named "${name}" already exists under this category.` },
      { status: 409 }
    )
  }

  try {
    const sub = await db.subcategory.create({
      data: { name, slug: finalSlug, categoryId: category.id },
    })
    return NextResponse.json(sub, { status: 201 })
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Database error while creating subcategory" },
      { status: 500 }
    )
  }
}
