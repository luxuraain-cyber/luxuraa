import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { slugify } from "@/lib/products"

export async function GET() {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      productCount: c._count.products,
    }))
  )
}

export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  let body: { name?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const name = (body.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }
  const baseSlug = slugify(name)
  if (!baseSlug) {
    return NextResponse.json({ error: "Invalid name" }, { status: 400 })
  }
  const existing = await db.category.findUnique({ where: { slug: baseSlug } })
  if (existing) {
    return NextResponse.json(
      { error: "Category already exists" },
      { status: 409 }
    )
  }

  const category = await db.category.create({ data: { name, slug: baseSlug } })
  return NextResponse.json(category, { status: 201 })
}
