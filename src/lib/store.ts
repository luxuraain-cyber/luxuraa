"use client"

import { create } from "zustand"

export type View = "home" | "brand" | "product" | "admin"

interface AppState {
  view: View
  brandSlug: string | null
  categorySlug: string | null
  subcategorySlug: string | null
  productId: string | null
  searchQuery: string
  hydrated: boolean

  goHome: () => void
  goBrand: (slug: string, categorySlug?: string | null) => void
  goCategory: (slug: string) => void
  goSubcategory: (categorySlug: string, subcategorySlug: string) => void
  goProduct: (id: string) => void
  goAdmin: () => void
  setCategory: (slug: string | null) => void
  setSearch: (q: string) => void
  hydrateFromQuery: (q: URLSearchParams) => void
  setHydrated: (v: boolean) => void
}

export const useStore = create<AppState>((set) => ({
  view: "home",
  brandSlug: null,
  categorySlug: null,
  subcategorySlug: null,
  productId: null,
  searchQuery: "",
  hydrated: false,

  goHome: () =>
    set({
      view: "home",
      brandSlug: null,
      categorySlug: null,
      subcategorySlug: null,
      productId: null,
    }),
  goBrand: (slug, categorySlug = null) =>
    set({
      view: "brand",
      brandSlug: slug,
      categorySlug,
      subcategorySlug: null,
      productId: null,
    }),
  goCategory: (slug) =>
    set({
      view: "brand",
      brandSlug: null,
      categorySlug: slug,
      subcategorySlug: null,
      productId: null,
    }),
  goSubcategory: (catSlug, subSlug) =>
    set({
      view: "brand",
      brandSlug: null,
      categorySlug: catSlug,
      subcategorySlug: subSlug,
      productId: null,
    }),
  goProduct: (id) =>
    set({ view: "product", productId: id }),
  goAdmin: () =>
    set({ view: "admin", brandSlug: null, productId: null, categorySlug: null, subcategorySlug: null }),
  setCategory: (slug) => set({ categorySlug: slug, subcategorySlug: null }),
  setSearch: (q) => set({ searchQuery: q }),
  hydrateFromQuery: (q) => {
    const view = (q.get("view") as View | null) ?? "home"
    const brandSlug = q.get("brand")
    const categorySlug = q.get("category")
    const subcategorySlug = q.get("subcategory")
    const productId = q.get("product")
    const search = q.get("q") ?? ""
    let nextView: View = "home"
    if (view === "admin") nextView = "admin"
    else if (productId) nextView = "product"
    else if (brandSlug || categorySlug) nextView = "brand"
    else nextView = "home"
    set({
      view: nextView,
      brandSlug,
      categorySlug,
      subcategorySlug,
      productId,
      searchQuery: search,
    })
  },
  setHydrated: (v) => set({ hydrated: v }),
}))
