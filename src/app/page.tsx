"use client"

import { Suspense } from "react"
import { StorefrontApp } from "@/components/storefront/StorefrontApp"

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B]">
          <p className="text-sm text-[#8A8580]">Loading Luxuraa...</p>
        </div>
      }
    >
      <StorefrontApp />
    </Suspense>
  )
}
