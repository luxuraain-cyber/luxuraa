import type { Metadata } from "next"
import { Playfair_Display, Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Luxuraa — Luxury Within Reach",
  description:
    "Luxuraa — premium first-copy luxury replicas from Gucci, Louis Vuitton, Rolex, Prada, Balenciaga and Hermès. Belts, shoes, bags, wallets, watches and more.",
  keywords: [
    "Luxuraa",
    "luxury",
    "first copy",
    "Gucci",
    "Louis Vuitton",
    "Rolex",
    "Prada",
    "Balenciaga",
    "Hermès",
    "belts",
    "bags",
    "shoes",
    "watches",
  ],
  authors: [{ name: "Luxuraa" }],
  openGraph: {
    title: "Luxuraa — Luxury Within Reach",
    description: "Premium first-copy luxury replicas. Order via WhatsApp.",
    siteName: "Luxuraa",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${playfair.variable} ${inter.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  )
}
