import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/auth-guard"
import { slugify } from "@/lib/products"

export async function GET() {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  const brands = await db.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(
    brands.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      description: b.description,
      logoUrl: b.logoUrl,
      productCount: b._count.products,
    }))
  )
}

export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  let body: { name?: string; description?: string; logoUrl?: string }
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
  let slug = baseSlug
  const existing = await db.brand.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json(
      { error: "Brand with this name already exists" },
      { status: 409 }
    )
  }

  const brand = await db.brand.create({
    data: {
      name,
      slug,
      description: body.description?.trim() || null,
      logoUrl: body.logoUrl?.trim() || null,
    },
  })

  return NextResponse.json(brand, { status: 201 })
}
