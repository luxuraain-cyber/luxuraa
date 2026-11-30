"use client"

import { cn } from "@/lib/utils"
import { formatINR } from "@/lib/products"
import type { SerializedProduct } from "@/lib/products"
import { useStore } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { WhatsAppButton } from "./WhatsAppButton"

type Props = {
  product: SerializedProduct
  className?: string
}

export function ProductCard({ product, className }: Props) {
  const goProduct = useStore((s) => s.goProduct)
  const image = product.images[0] ?? ""
  const compareAt = product.compareAtPrice ?? null
  const discountPct =
    compareAt && compareAt > product.price
      ? Math.round(((compareAt - product.price) / compareAt) * 100)
      : null

  const topTag = product.tags[0]

  return (
    <article
      onClick={() => goProduct(product.id)}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-lg border border-[#1F1F23] bg-[#111113] gold-glow transition-all hover:border-[#C9A961]/60",
        className
      )}
    >
      {/* Tag badge top-left */}
      {topTag && (
        <div className="pointer-events-none absolute left-2 top-2 z-10 flex flex-col gap-1">
          <Badge className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#C9A961] text-[10px] uppercase tracking-wide">
            {topTag}
          </Badge>
          {product.gender && product.gender !== "unisex" && (
            <Badge className="bg-[#0A0A0B]/80 text-[#C9A961] hover:bg-[#0A0A0B]/80 text-[10px] uppercase tracking-wide border border-[#C9A961]/30">
              {product.gender}
            </Badge>
          )}
        </div>
      )}
      {!topTag && product.gender && product.gender !== "unisex" && (
        <div className="pointer-events-none absolute left-2 top-2 z-10">
          <Badge className="bg-[#0A0A0B]/80 text-[#C9A961] hover:bg-[#0A0A0B]/80 text-[10px] uppercase tracking-wide border border-[#C9A961]/30">
            {product.gender}
          </Badge>
        </div>
      )}

      {/* WhatsApp button top-right */}
      <div className="absolute right-2 top-2 z-10">
        <WhatsAppButton
          product={product}
          variant="card"
        />
      </div>

      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#1F1F23]">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[#8A8580] text-sm">
            No image
          </div>
        )}
        {discountPct && (
          <div className="absolute bottom-2 left-2 rounded bg-[#0A0A0B]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#C9A961]">
            -{discountPct}%
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-1.5 p-4">
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#C9A961]">
          {product.brand?.name}
        </p>
        <h3 className="line-clamp-2 font-serif text-base font-medium leading-snug text-[#F5F1E8]">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 pt-1">
          <span className="font-serif text-lg font-semibold text-[#C9A961]">
            {formatINR(product.price)}
          </span>
          {compareAt && compareAt > product.price && (
            <span className="text-xs text-[#8A8580] line-through">
              {formatINR(compareAt)}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
