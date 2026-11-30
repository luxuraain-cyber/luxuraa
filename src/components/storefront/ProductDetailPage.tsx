"use client"

import { useEffect, useState } from "react"
import { useStore } from "@/lib/store"
import { formatINR, type SerializedProduct } from "@/lib/products"
import { Badge } from "@/components/ui/badge"
import { WhatsAppButton } from "./WhatsAppButton"
import { ProductCard } from "./ProductCard"
import { ChevronLeft, Check } from "lucide-react"
import { cn } from "@/lib/utils"

type ProductDetail = SerializedProduct & {
  related?: SerializedProduct[]
}

export function ProductDetailPage() {
  const productId = useStore((s) => s.productId)
  const goHome = useStore((s) => s.goHome)
  const goBrand = useStore((s) => s.goBrand)

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedBox, setSelectedBox] = useState<string>("Normal")
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    if (!productId) return
    setLoading(true)
    setError(null)
    setProduct(null)
    setSelectedSize(null)
    setSelectedColor(null)
    setSelectedBox("Normal")
    setActiveImage(0)
    fetch(`/api/products/${productId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Not found")
        return r.json()
      })
      .then((d) => setProduct(d))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [productId])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-lg bg-[#1F1F23]" />
          <div className="space-y-4">
            <div className="h-6 w-24 animate-pulse rounded bg-[#1F1F23]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#1F1F23]" />
            <div className="h-8 w-32 animate-pulse rounded bg-[#1F1F23]" />
            <div className="h-24 w-full animate-pulse rounded bg-[#1F1F23]" />
            <div className="h-12 w-full animate-pulse rounded bg-[#1F1F23]" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-sm text-[#8A8580]">
          {error ?? "Product not found."}
        </p>
        <button
          onClick={goHome}
          className="mt-4 text-sm text-[#C9A961] hover:underline"
        >
          Back to Home
        </button>
      </div>
    )
  }

  const images = product.images.length > 0 ? product.images : [""]

  // Dynamic pricing based on box selection
  const isOriginalBox = selectedBox === "Original"
  const displayPrice =
    isOriginalBox && product.originalBoxPrice != null
      ? product.originalBoxPrice
      : product.price
  const compareAt = product.compareAtPrice ?? null
  const discountPct =
    compareAt && compareAt > displayPrice
      ? Math.round(((compareAt - displayPrice) / compareAt) * 100)
      : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        onClick={goHome}
        className="mb-6 inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#8A8580] hover:text-[#C9A961]"
      >
        <ChevronLeft className="size-4" />
        Back to Home
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-[#1F1F23] bg-[#111113]">
            {images[activeImage] ? (
              <img
                src={images[activeImage]}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-[#8A8580]">
                No image
              </div>
            )}
            {discountPct && (
              <div className="absolute left-4 top-4 rounded bg-[#0A0A0B]/90 px-2 py-1 text-xs font-semibold text-[#C9A961]">
                Save {discountPct}%
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto lux-scroll">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "relative size-20 shrink-0 overflow-hidden rounded-md border-2 transition-all",
                    i === activeImage
                      ? "border-[#C9A961]"
                      : "border-[#1F1F23] hover:border-[#2A2A2E]"
                  )}
                >
                  {img ? (
                    <img
                      src={img}
                      alt={`${product.name} ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="size-full bg-[#1F1F23]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            {product.brand && (
              <button
                onClick={() => goBrand(product.brand!.slug)}
                className="text-xs uppercase tracking-[0.2em] text-[#C9A961] hover:underline"
              >
                {product.brand.name}
              </button>
            )}
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#F5F1E8] sm:text-4xl">
              {product.name}
            </h1>
          </div>

          {/* Price */}
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-serif text-3xl font-semibold text-[#C9A961]">
              {formatINR(displayPrice)}
            </span>
            {compareAt && compareAt > displayPrice && (
              <span className="text-base text-[#8A8580] line-through">
                {formatINR(compareAt)}
              </span>
            )}
            {discountPct && (
              <Badge className="bg-[#C9A961]/15 text-[#C9A961] hover:bg-[#C9A961]/15">
                Save {discountPct}%
              </Badge>
            )}
          </div>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <Badge
                  key={t}
                  variant="outline"
                  className="border-[#2A2A2E] text-[10px] uppercase tracking-wider text-[#8A8580]"
                >
                  {t}
                </Badge>
              ))}
            </div>
          )}

          {/* Description */}
          {product.description && (
            <p className="text-sm leading-relaxed text-[#8A8580] sm:text-base">
              {product.description}
            </p>
          )}

          {/* Size selector */}
          {product.sizes.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-widest text-[#F5F1E8]">
                  Size
                </p>
                {selectedSize && (
                  <span className="text-xs text-[#8A8580]">
                    Selected: {selectedSize}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={cn(
                      "min-w-11 rounded-md border px-4 py-2 text-xs uppercase tracking-wider transition-all",
                      selectedSize === s
                        ? "border-[#C9A961] bg-[#C9A961] text-[#0A0A0B]"
                        : "border-[#2A2A2E] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961]"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color selector */}
          {product.colors.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-widest text-[#F5F1E8]">
                  Color
                </p>
                {selectedColor && (
                  <span className="text-xs text-[#8A8580]">
                    Selected: {selectedColor}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((c) => {
                  const selected = selectedColor === c.name
                  return (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      aria-label={c.name}
                      className={cn(
                        "relative size-10 rounded-full border-2 transition-all",
                        selected
                          ? "border-[#C9A961] ring-2 ring-[#C9A961]/30"
                          : "border-[#2A2A2E] hover:border-[#C9A961]"
                      )}
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && (
                        <Check
                          className="absolute inset-0 m-auto size-4 text-white mix-blend-difference"
                          strokeWidth={3}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-[#8A8580]">
                {product.colors.map((c) => c.name).join(" · ")}
              </p>
            </div>
          )}

          {/* Box selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-[#F5F1E8]">
                Box
              </p>
              <span className="text-xs text-[#8A8580]">
                Selected: {selectedBox}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Normal", "Original"].map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBox(b)}
                  className={cn(
                    "min-w-20 rounded-md border px-5 py-2 text-xs uppercase tracking-wider transition-all",
                    selectedBox === b
                      ? "border-[#C9A961] bg-[#C9A961] text-[#0A0A0B]"
                      : "border-[#2A2A2E] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961]"
                  )}
                >
                  {b}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#8A8580]">
              Normal · standard packaging ·
              <span className="ml-1 text-[#C9A961]">Original</span> premium brand box
              {product.originalBoxPrice != null && product.originalBoxPrice !== product.price && (
                <span className="ml-2 text-[#C9A961]">
                  ({product.originalBoxPrice > product.price ? "+" : ""}{formatINR(product.originalBoxPrice - product.price)})
                </span>
              )}
            </p>
          </div>

          {/* WhatsApp CTA */}
          <div className="space-y-3 pt-2">
            <WhatsAppButton
              product={product}
              size={selectedSize}
              color={selectedColor}
              box={selectedBox}
              displayPrice={displayPrice}
            />
            <p className="text-center text-xs text-[#8A8580]">
              Order placed via WhatsApp · Min 30% advance · Balance on delivery
            </p>
          </div>
        </div>
      </div>

      {/* Related */}
      {product.related && product.related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-[#F5F1E8] sm:text-3xl">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-6">
            {product.related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
