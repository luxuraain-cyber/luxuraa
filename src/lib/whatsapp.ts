import type { SerializedProduct } from "@/lib/products"

export type WhatsAppVariant = {
  size?: string | null
  color?: string | null
  box?: string | null
  displayPrice?: number | null
}

function getStoreDomain(): string {
  if (typeof window !== "undefined") {
    return window.location.origin
  }
  return `https://${process.env.NEXT_PUBLIC_STORE_DOMAIN ?? "www.luxuraa.in"}`
}

export function buildWhatsappLink(
  product: Pick<
    SerializedProduct,
    "id" | "name" | "price" | "brand"
  > & { brand?: { name?: string } | null },
  variant: WhatsAppVariant = {}
): string {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999").replace(
    /[^0-9]/g,
    ""
  )
  const brandName = product.brand?.name ?? "—"
  const size = variant.size && variant.size.length > 0 ? variant.size : "Any"
  const color =
    variant.color && variant.color.length > 0 ? variant.color : "Any"
  const box =
    variant.box && variant.box.length > 0 ? variant.box : "Normal"
  const link = `${getStoreDomain()}/?product=${product.id}`
  const priceToShow = variant.displayPrice != null ? variant.displayPrice : product.price
  const advance = Math.round(priceToShow * 0.3)
  const message = [
    `Hi Luxuraa! I'd like to order:`,
    ``,
    `Product: ${product.name}`,
    `Brand: ${brandName}`,
    `Price: ₹${Math.round(priceToShow).toLocaleString("en-IN")}`,
    `Size: ${size}`,
    `Color: ${color}`,
    `Box: ${box}`,
    ``,
    `Advance (30%): ₹${advance.toLocaleString("en-IN")}`,
    `Balance on delivery: ₹${Math.round(priceToShow - advance).toLocaleString("en-IN")}`,
    ``,
    `Link: ${link}`,
  ].join("\n")
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function openWhatsapp(url: string) {
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer")
  }
}
