"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Search,
  Menu,
  ShieldCheck,
  X,
  ChevronDown,
  ChevronRight,
} from "lucide-react"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from "@/components/ui/hover-card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SerializedProduct } from "@/lib/products"
import { formatINR } from "@/lib/products"
import { cn } from "@/lib/utils"

type Brand = {
  id: string
  name: string
  slug: string
  description?: string | null
  productCount?: number
}

type Category = {
  id: string
  name: string
  slug: string
  productCount?: number
}

type Subcategory = {
  id: string
  name: string
  slug: string
  categoryId: string
  productCount?: number
}

type Props = {
  brands: Brand[]
  categories: Category[]
  subcategories?: Subcategory[]
}

export function Header({ brands, categories, subcategories = [] }: Props) {
  const goHome = useStore((s) => s.goHome)
  const goBrand = useStore((s) => s.goBrand)
  const goCategory = useStore((s) => s.goCategory)
  const goSubcategory = useStore((s) => s.goSubcategory)
  const goAdmin = useStore((s) => s.goAdmin)

  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [brandsOpen, setBrandsOpen] = useState(false)

  const sortedBrands = useMemo(
    () =>
      [...brands].sort((a, b) =>
        a.name.localeCompare(b.name, "en", { sensitivity: "base" })
      ),
    [brands]
  )

  // Categories hidden from header nav (Catu's Jewellery-specific + special)
  const HIDDEN_CATEGORY_SLUGS = [
    "festive-offer", "jewellery",
    "gift-box", "korean", "bracelet", "earrings", "oxidied", "rings",
    "combos", "neckless", "nose-pins", "mangasutram", "bangles",
    "silver-jewellery", "anti-tarnish",
  ]

  const sortedCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => !HIDDEN_CATEGORY_SLUGS.includes(c.slug))
        .sort((a, b) =>
          a.name.localeCompare(b.name, "en", { sensitivity: "base" })
        ),
    [categories]
  )

  async function ensureCategorySubs(_slug: string) {
    // No-op: subcategories are now pre-fetched from the cached homepage endpoint
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F1F23] bg-[#0A0A0B]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0A0A0B]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="inline-flex size-10 items-center justify-center rounded-md text-[#F5F1E8] hover:bg-[#1F1F23]"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-r border-[#1F1F23] bg-[#0A0A0B] p-0"
            >
              <SheetHeader className="border-b border-[#1F1F23] px-5 py-4">
                <SheetTitle className="font-serif text-xl text-[#C9A961]">
                  LUXURAA
                </SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-4rem)]">
                <div className="flex flex-col gap-1 p-4">
                  <button
                    className="rounded-md px-3 py-2 text-left text-sm text-[#F5F1E8] hover:bg-[#1F1F23]"
                    onClick={() => {
                      goHome()
                      setMobileOpen(false)
                    }}
                  >
                    Home
                  </button>

                  <p className="px-3 pb-1 pt-3 text-[10px] uppercase tracking-widest text-[#8A8580]">
                    Categories
                  </p>
                  {sortedCategories.map((c) => (
                    <button
                      key={c.id}
                      className="rounded-md px-3 py-2 text-left text-sm text-[#F5F1E8] hover:bg-[#1F1F23]"
                      onClick={() => {
                        goCategory(c.slug)
                        setMobileOpen(false)
                      }}
                    >
                      {c.name}
                    </button>
                  ))}

                  <div className="my-2 h-px bg-[#1F1F23]" />

                  <div className="flex items-center justify-between px-3 pb-1 pt-1">
                    <p className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                      Brands
                    </p>
                    <span className="text-[10px] text-[#8A8580]">
                      {sortedBrands.length}
                    </span>
                  </div>
                  {sortedBrands.map((b) => (
                    <button
                      key={b.id}
                      className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-[#F5F1E8] hover:bg-[#1F1F23]"
                      onClick={() => {
                        goBrand(b.slug)
                        setMobileOpen(false)
                      }}
                    >
                      <span>{b.name}</span>
                      {typeof b.productCount === "number" &&
                        b.productCount > 0 && (
                          <span className="text-[10px] text-[#8A8580]">
                            {b.productCount}
                          </span>
                        )}
                    </button>
                  ))}

                  <div className="my-2 h-px bg-[#1F1F23]" />
                  <button
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-[#8A8580] hover:bg-[#1F1F23]"
                    onClick={() => {
                      goAdmin()
                      setMobileOpen(false)
                    }}
                  >
                    <ShieldCheck className="size-4" />
                    Admin
                  </button>
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>

        {/* Wordmark */}
        <button
          onClick={goHome}
          className="font-serif text-xl font-semibold tracking-[0.2em] text-[#C9A961] sm:text-2xl"
        >
          LUXURAA
        </button>

        {/* Desktop nav: category hover dropdowns + Brands dropdown */}
        <nav className="hidden flex-1 items-center justify-center gap-5 xl:flex">
          {sortedCategories.map((cat) => (
            <CategoryNavItem
              key={cat.id}
              category={cat}
              subcategories={subcategories.filter((s) => s.categoryId === cat.id)}
              loading={false}
              onOpen={() => ensureCategorySubs(cat.slug)}
              onClickCategory={() => goCategory(cat.slug)}
              onClickSubcategory={(subSlug) =>
                goSubcategory(cat.slug, subSlug)
              }
            />
          ))}

          {/* Catu's Jewellery — special featured brand nav item */}
          <button
            onClick={() => goBrand("catus-jewellery")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C9A961] transition-colors hover:text-[#D4B978]"
          >
            Catu's Jewellery
          </button>

          {/* Brands dropdown */}
          <Popover open={brandsOpen} onOpenChange={setBrandsOpen}>
            <PopoverTrigger asChild>
              <button className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#F5F1E8]/80 transition-colors hover:text-[#C9A961]">
                Brands
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform",
                    brandsOpen && "rotate-180"
                  )}
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="center"
              sideOffset={8}
              className="w-[420px] border-[#2A2A2E] bg-[#111113] p-0"
            >
              <BrandDropdownContent
                brands={sortedBrands}
                onPick={(slug) => {
                  goBrand(slug)
                  setBrandsOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
            className="inline-flex size-10 items-center justify-center rounded-md text-[#F5F1E8] hover:bg-[#1F1F23]"
          >
            <Search className="size-5" />
          </button>
          <Button
            variant="ghost"
            onClick={goAdmin}
            className="hidden h-10 px-3 text-xs uppercase tracking-wider text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#C9A961] sm:inline-flex"
          >
            Admin
          </Button>
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </header>
  )
}

function CategoryNavItem({
  category,
  subcategories,
  loading,
  onOpen,
  onClickCategory,
  onClickSubcategory,
}: {
  category: Category
  subcategories?: Subcategory[]
  loading: boolean
  onOpen: () => void
  onClickCategory: () => void
  onClickSubcategory: (subSlug: string) => void
}) {
  return (
    <HoverCard
      openDelay={120}
      closeDelay={180}
      onOpenChange={(open) => {
        if (open) onOpen()
      }}
    >
      <HoverCardTrigger asChild>
        <button
          onClick={onClickCategory}
          className="relative text-xs font-medium uppercase tracking-wider text-[#F5F1E8]/80 transition-colors hover:text-[#C9A961]"
        >
          {category.name}
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        align="center"
        sideOffset={8}
        className="w-[420px] max-w-[calc(100vw-2rem)] border-[#2A2A2E] bg-[#0A0A0B] p-0 shadow-2xl"
      >
        <div className="flex flex-col">
          {/* Top: View All link */}
          <button
            onClick={onClickCategory}
            className="group flex items-center justify-between border-b border-[#1F1F23] px-5 py-3 text-left transition-colors hover:bg-[#111113]"
          >
            <span className="text-sm font-semibold uppercase tracking-wider text-[#C9A961]">
              View All {category.name}
            </span>
            <ChevronRight className="size-4 text-[#C9A961] transition-transform group-hover:translate-x-1" />
          </button>

          {/* Subcategory list */}
          <div className="p-3">
            {loading && (
              <p className="px-2 py-6 text-center text-sm text-[#8A8580]">
                Loading subcategories…
              </p>
            )}
            {!loading && subcategories && subcategories.length === 0 && (
              <p className="px-2 py-6 text-center text-sm text-[#8A8580]">
                No subcategories yet.
              </p>
            )}
            {!loading && subcategories && subcategories.length > 0 && (
              <div className="flex flex-col gap-0.5">
                {subcategories.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onClickSubcategory(s.slug)}
                    className="flex items-center justify-between rounded-md px-3 py-2 text-left text-sm text-[#F5F1E8] transition-colors hover:bg-[#1F1F23] hover:text-[#C9A961]"
                  >
                    <span>{s.name}</span>
                    {typeof s.productCount === "number" &&
                      s.productCount > 0 && (
                        <span className="ml-2 shrink-0 text-[10px] text-[#8A8580]">
                          {s.productCount}
                        </span>
                      )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

function BrandDropdownContent({
  brands,
  onPick,
}: {
  brands: Brand[]
  onPick: (slug: string) => void
}) {
  const [filter, setFilter] = useState("")

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return brands
    return brands.filter((b) => b.name.toLowerCase().includes(q))
  }, [brands, filter])

  return (
    <div className="flex flex-col">
      <div className="border-b border-[#1F1F23] p-3">
        <div className="flex items-center gap-2 rounded-md bg-[#0A0A0B] px-3">
          <Search className="size-4 text-[#8A8580]" />
          <input
            autoFocus
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter brands..."
            className="h-9 flex-1 bg-transparent text-sm text-[#F5F1E8] outline-none placeholder:text-[#8A8580]"
          />
          {filter && (
            <button
              onClick={() => setFilter("")}
              aria-label="Clear filter"
              className="text-[#8A8580] hover:text-[#F5F1E8]"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      <ScrollArea className="h-[360px]">
        <div className="grid grid-cols-2 gap-1 p-2">
          {filtered.length === 0 && (
            <p className="col-span-2 px-3 py-6 text-center text-sm text-[#8A8580]">
              No brands match &quot;{filter}&quot;.
            </p>
          )}
          {filtered.map((b) => (
            <button
              key={b.id}
              onClick={() => onPick(b.slug)}
              className="flex items-center justify-between rounded-md px-3 py-2 text-left text-sm text-[#F5F1E8] transition-colors hover:bg-[#1F1F23] hover:text-[#C9A961]"
            >
              <span className="truncate">{b.name}</span>
              {typeof b.productCount === "number" && b.productCount > 0 && (
                <span className="ml-2 shrink-0 rounded-full bg-[#1F1F23] px-1.5 py-0.5 text-[10px] text-[#8A8580]">
                  {b.productCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SerializedProduct[]>([])
  const [loading, setLoading] = useState(false)
  const goProduct = useStore((s) => s.goProduct)

  useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(q)}&limit=8`
        )
        const data = await res.json()
        setResults(data.items ?? [])
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 200)
    return () => clearTimeout(t)
  }, [query, open])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0A0A0B]/80 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-lg border border-[#2A2A2E] bg-[#111113] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[#1F1F23] px-4">
          <Search className="size-5 text-[#8A8580]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands, categories..."
            className="h-14 flex-1 bg-transparent text-base text-[#F5F1E8] outline-none placeholder:text-[#8A8580]"
          />
          <button
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-md text-[#8A8580] hover:bg-[#1F1F23]"
            aria-label="Close search"
          >
            <X className="size-5" />
          </button>
        </div>
        <ScrollArea className="max-h-96">
          <div className="p-2">
            {loading && (
              <p className="px-3 py-4 text-sm text-[#8A8580]">Searching...</p>
            )}
            {!loading && query.trim().length >= 2 && results.length === 0 && (
              <p className="px-3 py-4 text-sm text-[#8A8580]">
                No products found.
              </p>
            )}
            {!loading && query.trim().length < 2 && (
              <p className="px-3 py-4 text-sm text-[#8A8580]">
                Type at least 2 characters to search.
              </p>
            )}
            {results.length > 0 && (
              <ul className="flex flex-col gap-1">
                {results.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => {
                        goProduct(p.id)
                        onClose()
                      }}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-[#1F1F23]"
                    >
                      <div className="size-12 shrink-0 overflow-hidden rounded bg-[#1F1F23]">
                        {p.images[0] && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wider text-[#C9A961]">
                          {p.brand?.name}
                        </p>
                        <p className="truncate text-sm text-[#F5F1E8]">
                          {p.name}
                        </p>
                      </div>
                      <span className="font-serif text-sm text-[#C9A961]">
                        {formatINR(p.price)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
