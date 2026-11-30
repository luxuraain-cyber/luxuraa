import type { Product, Brand, Category, Subcategory } from "@prisma/client"

export type ColorOption = { name: string; hex: string }

export type SerializedProduct = {
  id: string
  name: string
  slug: string
  brandId: string
  categoryId: string
  description: string | null
  price: number
  compareAtPrice: number | null
  originalBoxPrice: number | null
  gender: string
  subcategoryId: string | null
  additionalCategories: string[]
  additionalSubcategories: string[]
  subcategory?: { id: string; name: string; slug: string } | null
  images: string[]
  sizes: string[]
  colors: ColorOption[]
  tags: string[]
  isFeatured: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  brand?: Pick<Brand, "id" | "name" | "slug"> | null
  category?: Pick<Category, "id" | "name" | "slug"> | null
}

type ProductWithRelations = Product & {
  brand?: Brand | null
  category?: Category | null
  subcategory?: Subcategory | null
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function serializeProduct(
  p: ProductWithRelations
): SerializedProduct {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    brandId: p.brandId,
    categoryId: p.categoryId,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    originalBoxPrice: p.originalBoxPrice,
    gender: p.gender,
    subcategoryId: p.subcategoryId,
    additionalCategories: safeParse<string[]>(p.additionalCategories, []),
    additionalSubcategories: safeParse<string[]>(p.additionalSubcategories, []),
    subcategory: p.subcategory
      ? { id: p.subcategory.id, name: p.subcategory.name, slug: p.subcategory.slug }
      : null,
    images: safeParse<string[]>(p.images, []),
    sizes: safeParse<string[]>(p.sizes, []),
    colors: safeParse<ColorOption[]>(p.colors, []),
    tags: safeParse<string[]>(p.tags, []),
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    brand: p.brand
      ? { id: p.brand.id, name: p.brand.name, slug: p.brand.slug }
      : null,
    category: p.category
      ? { id: p.category.id, name: p.category.name, slug: p.category.slug }
      : null,
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

export function randomSuffix(length = 4): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let out = ""
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value)
}
