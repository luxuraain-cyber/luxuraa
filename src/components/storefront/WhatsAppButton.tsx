"use client"

import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { buildWhatsappLink, openWhatsapp } from "@/lib/whatsapp"
import type { SerializedProduct } from "@/lib/products"

type Props = {
  product: Pick<SerializedProduct, "id" | "name" | "price" | "brand"> & {
    brand?: { name?: string } | null
  }
  size?: string | null
  color?: string | null
  box?: string | null
  displayPrice?: number | null
  variant?: "card" | "cta"
  className?: string
  children?: React.ReactNode
}

export function WhatsAppButton({
  product,
  size,
  color,
  box,
  displayPrice,
  variant = "cta",
  className,
  children,
}: Props) {
  const url = buildWhatsappLink(product, { size, color, box, displayPrice })

  if (variant === "card") {
    return (
      <button
        type="button"
        aria-label={`Order ${product.name} on WhatsApp`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          openWhatsapp(url)
        }}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40",
          className
        )}
      >
        <MessageCircle className="size-4" />
      </button>
    )
  }

  return (
    <Button
      type="button"
      onClick={() => openWhatsapp(url)}
      className={cn(
        "h-12 w-full rounded-md bg-[#C9A961] text-[#0A0A0B] text-sm font-semibold uppercase tracking-wide shadow-md transition hover:bg-[#D4B978] focus-visible:ring-[#C9A961]/50",
        className
      )}
    >
      <MessageCircle className="size-5" />
      {children ?? "Order on WhatsApp"}
    </Button>
  )
}
