"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useStore, type View } from "@/lib/store"
import { Header } from "./Header"
import { Footer } from "./Footer"
import { HomePage } from "./HomePage"
import { BrandPage } from "./BrandPage"
import { ProductDetailPage } from "./ProductDetailPage"
import { AdminLogin } from "@/components/admin/AdminLogin"
import { AdminDashboard } from "@/components/admin/AdminDashboard"
import type { SerializedProduct } from "@/lib/products"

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

type SessionInfo = {
  status: "loading" | "authenticated" | "unauthenticated"
  email?: string
}

export function StorefrontApp() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const view = useStore((s) => s.view)
  const brandSlug = useStore((s) => s.brandSlug)
  const categorySlug = useStore((s) => s.categorySlug)
  const subcategorySlug = useStore((s) => s.subcategorySlug)
  const productId = useStore((s) => s.productId)
  const hydrated = useStore((s) => s.hydrated)
  const hydrateFromQuery = useStore((s) => s.hydrateFromQuery)
  const setHydrated = useStore((s) => s.setHydrated)

  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<{ id: string; name: string; slug: string; categoryId: string; productCount?: number }[]>([])
  const [catalogProducts, setCatalogProducts] = useState<SerializedProduct[]>([])
  const [session, setSession] = useState<SessionInfo>({ status: "loading" })

  // Fetch session info client-side (avoids SessionProvider SSR issues)
  useEffect(() => {
    let cancelled = false
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        if (data && data.user) {
          setSession({
            status: "authenticated",
            email: data.user.email,
          })
        } else {
          setSession({ status: "unauthenticated" })
        }
      })
      .catch(() => {
        if (!cancelled) setSession({ status: "unauthenticated" })
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Hydrate from URL once
  useEffect(() => {
    if (hydrated) return
    const q = new URLSearchParams(searchParams.toString())
    hydrateFromQuery(q)
    setHydrated(true)
  }, [hydrated, searchParams, hydrateFromQuery, setHydrated])

  // Sync store changes back to URL
  useEffect(() => {
    if (!hydrated) return
    const params = new URLSearchParams()
    if (view === "admin") {
      params.set("view", "admin")
    } else if (view === "product" && productId) {
      params.set("view", "product")
      params.set("product", productId)
    } else if (view === "brand") {
      params.set("view", "brand")
      if (brandSlug) params.set("brand", brandSlug)
      if (categorySlug) params.set("category", categorySlug)
      if (subcategorySlug) params.set("subcategory", subcategorySlug)
    }
    const queryString = params.toString()
    const newUrl = queryString ? `/?${queryString}` : "/"
    const current = window.location.pathname + window.location.search
    if (current !== newUrl) {
      router.replace(newUrl, { scroll: false })
    }
  }, [view, brandSlug, categorySlug, subcategorySlug, productId, hydrated, router])

  // Load ALL data in ONE parallel fetch (brands+categories+subs from homepage, products from catalog)
  // Both are CDN-cached. Catalog is reused for ALL brand/category page navigations (no re-fetch).
  useEffect(() => {
    Promise.all([
      fetch("/api/homepage").then((r) => r.json()),
      fetch("/api/catalog").then((r) => r.json()),
    ])
      .then(([home, catalog]) => {
        setBrands(Array.isArray(home.brands) ? home.brands : [])
        setCategories(Array.isArray(home.categories) ? home.categories : [])
        setSubcategories(Array.isArray(home.subcategories) ? home.subcategories : [])
        setCatalogProducts(Array.isArray(catalog) ? catalog : [])
      })
      .catch(() => {
        setBrands([])
        setCategories([])
        setSubcategories([])
        setCatalogProducts([])
      })
  }, [])

  // Scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [view, brandSlug, categorySlug, subcategorySlug, productId])

  // Admin view: render without header/footer
  if (view === "admin") {
    if (session.status === "loading") {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B]">
          <p className="text-sm text-[#8A8580]">Loading...</p>
        </div>
      )
    }
    if (session.status === "authenticated") {
      return (
        <AdminDashboard
          brands={brands}
          categories={categories}
          email={session.email}
        />
      )
    }
    return (
      <div className="min-h-screen bg-[#0A0A0B]">
        <AdminLogin />
      </div>
    )
  }

  // Storefront: header + main + footer
  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0B]">
      <Header brands={brands} categories={categories} subcategories={subcategories} />
      <main className="flex-1">
        {view === "home" && (
          <HomePage brands={brands} categories={categories} />
        )}
        {view === "brand" && (
          <BrandPage brands={brands} categories={categories} subcategories={subcategories} catalogProducts={catalogProducts} />
        )}
        {view === "product" && <ProductDetailPage />}
      </main>
      <Footer />
    </div>
  )
}

export type { View }
