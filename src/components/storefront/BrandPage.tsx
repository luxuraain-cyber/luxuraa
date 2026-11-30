"use client"

import { useEffect, useMemo, useState } from "react"
import { useStore } from "@/lib/store"
import { ProductCard } from "./ProductCard"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChevronLeft } from "lucide-react"
import type { SerializedProduct } from "@/lib/products"

type Category = {
  id: string
  name: string
  slug: string
}

type Brand = {
  id: string
  name: string
  slug: string
  description?: string | null
  logoUrl?: string | null
}

type Props = {
  brands: Brand[]
  categories: Category[]
  subcategories?: { id: string; name: string; slug: string; categoryId: string; productCount?: number }[]
  catalogProducts?: SerializedProduct[]
}

const ALL_TAGS = [
  "bestseller",
  "new arrival",
  "premium",
  "mirror quality",
  "hot",
  "trending",
  "limited",
]

export function BrandPage({ brands, categories, subcategories = [], catalogProducts = [] }: Props) {
  const brandSlug = useStore((s) => s.brandSlug)
  const categorySlug = useStore((s) => s.categorySlug)
  const subcategorySlug = useStore((s) => s.subcategorySlug)
  const setCategory = useStore((s) => s.setCategory)
  const goHome = useStore((s) => s.goHome)

  const [products, setProducts] = useState<SerializedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [activeGender, setActiveGender] = useState<string | null>(null)
  const [priceMin, setPriceMin] = useState<number | null>(null)
  const [priceMax, setPriceMax] = useState<number | null>(null)
  const [activeColor, setActiveColor] = useState<string | null>(null)

  const brand = useMemo(
    () => brands.find((b) => b.slug === brandSlug) ?? null,
    [brands, brandSlug]
  )
  const category = useMemo(
    () => categories.find((c) => c.slug === categorySlug) ?? null,
    [categories, categorySlug]
  )

  // Reset filters when brand/category/subcategory changes
  useEffect(() => {
    setActiveTag(null)
    setActiveGender(null)
    setPriceMin(null)
    setPriceMax(null)
    setActiveColor(null)
  }, [brandSlug, categorySlug, subcategorySlug])

  // Filter pre-fetched catalog data client-side (INSTANT — no API call needed)
  // Catalog was fetched once by StorefrontApp and passed down as a prop
  useEffect(() => {
    if (catalogProducts.length === 0) {
      setLoading(true)
      // Fallback: fetch if catalog wasn't passed (e.g. direct page load)
      fetch("/api/catalog")
        .then((r) => r.json())
        .then((all: SerializedProduct[]) => {
          let filtered = all
          if (brandSlug) filtered = filtered.filter((p) => p.brand?.slug === brandSlug)
          if (categorySlug) filtered = filtered.filter((p) =>
            p.category?.slug === categorySlug || p.additionalCategories?.includes(categorySlug)
          )
          if (subcategorySlug) filtered = filtered.filter((p) =>
            p.subcategory?.slug === subcategorySlug || p.additionalSubcategories?.includes(subcategorySlug)
          )
          setProducts(filtered)
        })
        .catch(() => setProducts([]))
        .finally(() => setLoading(false))
      return
    }
    // Use pre-fetched catalog data — instant filtering, no network call
    let filtered = catalogProducts
    if (brandSlug) filtered = filtered.filter((p) => p.brand?.slug === brandSlug)
    if (categorySlug) filtered = filtered.filter((p) =>
      p.category?.slug === categorySlug || p.additionalCategories?.includes(categorySlug)
    )
    if (subcategorySlug) filtered = filtered.filter((p) =>
      p.subcategory?.slug === subcategorySlug || p.additionalSubcategories?.includes(subcategorySlug)
    )
    setProducts(filtered)
    setLoading(false)
  }, [brandSlug, categorySlug, subcategorySlug, catalogProducts])

  // Compute category tabs from fetched products (only when brand is set)
  const tabsData = useMemo(() => {
    if (!brandSlug) return []
    const catSlugs = new Set<string>()
    products.forEach((p) => {
      if (p.category?.slug) catSlugs.add(p.category.slug)
    })
    const list: Category[] = []
    categories.forEach((c) => {
      if (catSlugs.has(c.slug)) list.push(c)
    })
    return list
  }, [products, categories, brandSlug])

  const filtered = useMemo(() => {
    let result = products
    if (activeTag) result = result.filter((p) => p.tags.includes(activeTag))
    if (activeGender) result = result.filter((p) => p.gender === activeGender)
    if (activeColor) result = result.filter((p) => p.colors.some((c) => c.name === activeColor))
    if (priceMin != null) result = result.filter((p) => p.price >= priceMin)
    if (priceMax != null) result = result.filter((p) => p.price <= priceMax)
    return result
  }, [products, activeTag, activeGender, activeColor, priceMin, priceMax])

  // Compute available colors from products
  const availableColors = useMemo(() => {
    const map = new Map<string, string>() // name -> hex
    products.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)))
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }))
  }, [products])

  // Compute price range from products
  const priceRange = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 50000 }
    const prices = products.map((p) => p.price)
    return { min: Math.floor(Math.min(...prices) / 100) * 100, max: Math.ceil(Math.max(...prices) / 100) * 100 }
  }, [products])

  const title = brand
    ? brand.name
    : subcategorySlug
    ? subcategorySlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : category
    ? category.name
    : "Catalogue"
  const subtitle = brand?.description
    ? brand.description
    : subcategorySlug && category
    ? `${subcategorySlug.replace(/-/g, " ")} under ${category.name}`
    : category
    ? `Browse all ${category.name.toLowerCase()} across every maison.`
    : ""

  const hasActiveFilters =
    activeTag || activeGender || activeColor || priceMin != null || priceMax != null

  const clearFilters = () => {
    setActiveTag(null)
    setActiveGender(null)
    setActiveColor(null)
    setPriceMin(null)
    setPriceMax(null)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        onClick={goHome}
        className="mb-6 inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#8A8580] hover:text-[#C9A961]"
      >
        <ChevronLeft className="size-4" />
        Back to Home
      </button>

      <header className="mb-10 border-b border-[#1F1F23] pb-8 text-center">
        {brand?.logoUrl && (
          <div className="mb-4 flex justify-center">
            <img
              src={brand.logoUrl}
              alt={`${brand.name} logo`}
              referrerPolicy="no-referrer"
              className="max-h-32 rounded-lg object-contain"
            />
          </div>
        )}
        <p className="text-xs uppercase tracking-[0.3em] text-[#C9A961]">
          {brand ? "Maison" : "Category"}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-[#F5F1E8] sm:text-5xl md:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#8A8580] sm:text-base">
            {subtitle}
          </p>
        )}
      </header>

      {/* Category tabs (only when brand is set) */}
      {brandSlug && tabsData.length > 0 && (
        <Tabs
          value={categorySlug ?? "all"}
          onValueChange={(v) => setCategory(v === "all" ? null : v)}
          className="mb-8"
        >
          <ScrollArea className="w-full whitespace-nowrap">
            <TabsList className="inline-flex h-auto gap-1 rounded-md border border-[#1F1F23] bg-[#0D0D0F] p-1">
              <TabsTrigger
                value="all"
                className="rounded px-4 py-2 text-xs uppercase tracking-wider text-[#8A8580] data-[state=active]:bg-[#C9A961] data-[state=active]:text-[#0A0A0B]"
              >
                All
              </TabsTrigger>
              {tabsData.map((c) => (
                <TabsTrigger
                  key={c.id}
                  value={c.slug}
                  className="rounded px-4 py-2 text-xs uppercase tracking-wider text-[#8A8580] data-[state=active]:bg-[#C9A961] data-[state=active]:text-[#0A0A0B]"
                >
                  {c.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
        </Tabs>
      )}

      {/* Layout: filter sidebar + product grid */}
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        {/* Filter sidebar */}
        <aside className="lg:w-60 lg:shrink-0">
          <div className="sticky top-20 space-y-6 rounded-lg border border-[#1F1F23] bg-[#111113] p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-sm uppercase tracking-wider text-[#F5F1E8]">
                Filters
              </h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-[10px] uppercase tracking-wider text-[#C9A961] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Gender filter */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                Gender
              </p>
              <div className="flex flex-wrap gap-1">
                {([null, "men", "women", "unisex"] as const).map((g) => (
                  <button
                    key={g ?? "all"}
                    onClick={() => setActiveGender(g)}
                    className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                      activeGender === g
                        ? "border-[#C9A961] bg-[#C9A961] text-[#0A0A0B]"
                        : "border-[#2A2A2E] text-[#8A8580] hover:border-[#C9A961]"
                    }`}
                  >
                    {g === null ? "All" : g}
                  </button>
                ))}
              </div>
            </div>

            {/* Price range */}
            {products.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                  Price Range
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder={`₹${priceRange.min}`}
                    value={priceMin ?? ""}
                    onChange={(e) =>
                      setPriceMin(e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-20 rounded border border-[#2A2A2E] bg-[#0A0A0B] px-2 py-1 text-xs text-[#F5F1E8] placeholder:text-[#8A8580]"
                  />
                  <span className="text-xs text-[#8A8580]">—</span>
                  <input
                    type="number"
                    placeholder={`₹${priceRange.max}`}
                    value={priceMax ?? ""}
                    onChange={(e) =>
                      setPriceMax(e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-20 rounded border border-[#2A2A2E] bg-[#0A0A0B] px-2 py-1 text-xs text-[#F5F1E8] placeholder:text-[#8A8580]"
                  />
                </div>
              </div>
            )}

            {/* Color filter */}
            {availableColors.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                  Color
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() =>
                        setActiveColor(activeColor === c.name ? null : c.name)
                      }
                      title={c.name}
                      className={`size-6 rounded-full border-2 transition-all ${
                        activeColor === c.name
                          ? "border-[#C9A961] ring-2 ring-[#C9A961]/30"
                          : "border-[#2A2A2E] hover:border-[#C9A961]"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Tag filter */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                Tags
              </p>
              <div className="flex flex-wrap gap-1">
                {ALL_TAGS.map((t) => (
                  <button
                    key={t}
                    onClick={() =>
                      setActiveTag(activeTag === t ? null : t)
                    }
                    className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                      activeTag === t
                        ? "border-[#C9A961] bg-[#C9A961] text-[#0A0A0B]"
                        : "border-[#2A2A2E] text-[#8A8580] hover:border-[#C9A961]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-lg bg-[#1F1F23]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-lg border border-[#1F1F23] bg-[#111113] py-20 text-center">
              <p className="text-sm text-[#8A8580]">
                No products found in this filter.
              </p>
            </div>
          ) : (
            <>
              <p className="mb-4 text-xs uppercase tracking-wider text-[#8A8580]">
                {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              </p>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
