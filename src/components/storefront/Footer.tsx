"use client"

import { Instagram, Mail, MessageCircle } from "lucide-react"

export function Footer() {
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999"
  const formattedPhone = `+${whatsappNumber.slice(0, 2)} ${whatsappNumber.slice(
    2,
    7
  )} ${whatsappNumber.slice(7)}`

  return (
    <footer className="mt-auto border-t border-[#1F1F23] bg-[#0D0D0F]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand blurb */}
          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold tracking-[0.2em] text-[#C9A961]">
              LUXURAA
            </h3>
            <p className="text-sm leading-relaxed text-[#8A8580]">
              Premium first-copy luxury replicas, crafted with meticulous
              attention to detail. Luxury within reach, delivered with
              discretion.
            </p>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-[#F5F1E8]">
              Maison
            </h4>
            <ul className="space-y-2 text-sm text-[#8A8580]">
              <li>
                <a className="transition-colors hover:text-[#C9A961]" href="#">
                  About Us
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-[#C9A961]" href="#">
                  Contact
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-[#C9A961]" href="#">
                  Shipping &amp; Returns
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-[#C9A961]" href="#">
                  Sizing Guide
                </a>
              </li>
            </ul>
          </div>

          {/* Brands */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-[#F5F1E8]">
              Houses
            </h4>
            <ul className="space-y-2 text-sm text-[#8A8580]">
              <li>Gucci</li>
              <li>Louis Vuitton</li>
              <li>Rolex</li>
              <li>Prada</li>
              <li>Balenciaga</li>
              <li>Hermès</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-[#F5F1E8]">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-[#8A8580]">
              <li className="flex items-center gap-2">
                <MessageCircle className="size-4 text-[#C9A961]" />
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#C9A961]"
                >
                  {formattedPhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-[#C9A961]" />
                <a
                  href="mailto:hello@luxuraa.in"
                  className="transition-colors hover:text-[#C9A961]"
                >
                  hello@luxuraa.in
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="size-4 text-[#C9A961]" />
                <a
                  href="#"
                  className="transition-colors hover:text-[#C9A961]"
                >
                  @luxuraa.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#1F1F23] pt-6">
          <div className="flex flex-col gap-2 text-center text-xs text-[#8A8580]">
            <p>
              © {new Date().getFullYear()} Luxuraa · www.luxuraa.in
            </p>
            <p className="text-[10px] uppercase tracking-wider">
              First-copy premium replicas — for novelty purposes only.
              Not affiliated with any brand.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
