"use client"

import { useEffect, useState } from "react"
import { useStore } from "@/lib/store"
import { ProductCard } from "./ProductCard"
import { Button } from "@/components/ui/button"
import type { SerializedProduct } from "@/lib/products"
import { ChevronRight } from "lucide-react"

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

type Props = {
  brands: Brand[]
  categories: Category[]
}

export function HomePage({ brands, categories }: Props) {
  const goBrand = useStore((s) => s.goBrand)
  const goCategory = useStore((s) => s.goCategory)
  const goProduct = useStore((s) => s.goProduct)
  const setCategory = useStore((s) => s.setCategory)

  const [featured, setFeatured] = useState<SerializedProduct[]>([])
  const [newArrivals, setNewArrivals] = useState<SerializedProduct[]>([])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        // Use the combined homepage endpoint — 1 call instead of 2
        const res = await fetch("/api/homepage")
        const data = await res.json()
        if (cancelled) return
        setFeatured(data.featured ?? [])
        setNewArrivals(data.newArrivals ?? [])
      } catch {
        // ignore
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="w-full">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#1F1F23]">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(201,169,97,0.18) 0%, rgba(10,10,11,0) 60%), linear-gradient(to bottom, #0A0A0B, #0A0A0B)",
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1600&q=70)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.9) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.9) 100%)",
          }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-[#C9A961]">
            Premium First-Copy Maison
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-[#F5F1E8] sm:text-5xl md:text-6xl lg:text-7xl">
            Luxury Within
            <br />
            <span className="text-[#C9A961]">Reach</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-[#8A8580] sm:text-lg">
            Meticulously crafted replicas of the world&apos;s most coveted
            maisons — Gucci, Louis Vuitton, Rolex, Prada, Balenciaga and
            Hermès. Authentic detailing, mirror-quality finish, ordered
            through WhatsApp.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={() => {
                document
                  .getElementById("brands")
                  ?.scrollIntoView({ behavior: "smooth" })
              }}
              className="h-12 rounded-md bg-[#C9A961] px-8 text-sm font-semibold uppercase tracking-wider text-[#0A0A0B] hover:bg-[#D4B978]"
            >
              Explore Collection
            </Button>
            <Button
              onClick={() => {
                document
                  .getElementById("featured")
                  ?.scrollIntoView({ behavior: "smooth" })
              }}
              variant="outline"
              className="h-12 rounded-md border-[#2A2A2E] px-8 text-sm uppercase tracking-wider text-[#F5F1E8] hover:bg-[#1F1F23] hover:text-[#C9A961]"
            >
              Curated Picks
            </Button>
          </div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      {categories.length > 0 && (
        <section className="border-b border-[#1F1F23] bg-[#0D0D0F]">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6 lg:px-8 lux-scroll">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => goCategory(c.slug)}
                className="shrink-0 rounded-full border border-[#2A2A2E] px-4 py-1.5 text-xs uppercase tracking-wider text-[#8A8580] transition-colors hover:border-[#C9A961] hover:text-[#C9A961]"
              >
                {c.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Catu's Jewellery — landscape showcase block */}
      <section className="border-b border-[#1F1F23]">
        <div className="relative mx-auto max-w-7xl overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(201,169,97,0.12) 0%, rgba(10,10,11,0) 70%)",
            }}
          />
          <div className="relative flex flex-col items-center gap-6 px-4 py-12 text-center sm:flex-row sm:justify-between sm:px-8 sm:py-16 lg:px-12">
            <div className="flex flex-col items-center gap-3 sm:items-start">
              <img
                src="https://res.cloudinary.com/z1xvqzu8/image/upload/v1795980484/luxuraa/brands/dg2mw1werne4ay7fgp3s.jpg"
                alt="Catu's Jewellery"
                referrerPolicy="no-referrer"
                className="max-h-28 rounded-lg object-contain sm:max-h-32"
              />
              <p className="text-sm italic text-[#8A8580]">
                A Little Sparkle. A Lot of Style.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4 sm:items-end">
              <p className="max-w-xs text-sm text-[#F5F1E8]/80">
                Premium first-copy jewellery — earrings, bracelets, necklaces & more.
              </p>
              <Button
                onClick={() => goBrand("catus-jewellery")}
                className="h-11 rounded-md bg-[#C9A961] px-8 text-sm font-semibold uppercase tracking-wider text-[#0A0A0B] hover:bg-[#D4B978]"
              >
                Shop Catu's Jewellery
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section id="featured" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Curated Picks"
          title="Featured Pieces"
        />
        {featured.length === 0 ? (
          <SkeletonGrid />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* NEW ARRIVALS */}
      <section className="border-t border-[#1F1F23] bg-[#0D0D0F]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Just Landed" title="New Arrivals" />
          {newArrivals.length === 0 ? (
            <SkeletonGrid />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BRANDS */}
      <section
        id="brands"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <SectionHeading eyebrow="Explore by Maison" title="The Houses" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
          {brands.map((b) => (
            <button
              key={b.id}
              onClick={() => goBrand(b.slug)}
              className="group relative overflow-hidden rounded-lg border border-[#1F1F23] bg-[#111113] p-8 text-center gold-glow transition-all hover:border-[#C9A961]/60"
            >
              <h3 className="font-serif text-2xl font-semibold text-[#F5F1E8] transition-colors group-hover:text-[#C9A961] sm:text-3xl">
                {b.name}
              </h3>
              <p className="mt-2 text-xs uppercase tracking-widest text-[#8A8580]">
                {b.productCount ?? 0} Pieces
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#C9A961] opacity-0 transition-opacity group-hover:opacity-100">
                Discover <ChevronRight className="size-3" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string
  title: string
}) {
  return (
    <div className="mb-8 flex flex-col items-start gap-1 sm:mb-10">
      <p className="text-xs uppercase tracking-[0.3em] text-[#C9A961]">
        {eyebrow}
      </p>
      <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8] sm:text-3xl md:text-4xl">
        {title}
      </h2>
    </div>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="aspect-square animate-pulse rounded-lg bg-[#1F1F23]"
        />
      ))}
    </div>
  )
}
