"use client"

import { useEffect, useState } from "react"
import { signOut } from "next-auth/react"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ProductForm } from "./ProductForm"
import { BrandsManager } from "./BrandsManager"
import { CategoriesManager } from "./CategoriesManager"
import { SubcategoriesManager } from "./SubcategoriesManager"
import { useToast } from "@/hooks/use-toast"
import { formatINR, type SerializedProduct } from "@/lib/products"
import {
  LayoutDashboard,
  Package,
  Tag,
  Layers,
  LogOut,
  Store,
  Menu,
  Pencil,
  Trash2,
  Plus,
  Star,
} from "lucide-react"
import { cn } from "@/lib/utils"

type Brand = {
  id: string
  name: string
  slug: string
}
type Category = {
  id: string
  name: string
  slug: string
}

type Stats = {
  totalProducts: number
  totalBrands: number
  totalCategories: number
  featuredCount: number
  activeCount: number
  recentProducts: SerializedProduct[]
}

type AdminView = "dashboard" | "products" | "brands" | "categories" | "subcategories"

export function AdminDashboard({
  brands,
  categories,
  email,
}: {
  brands: Brand[]
  categories: Category[]
  email?: string
}) {
  const goHome = useStore((s) => s.goHome)
  const { toast } = useToast()
  const [view, setView] = useState<AdminView>("dashboard")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const navItems: { key: AdminView; label: string; icon: React.ElementType }[] =
    [
      { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { key: "products", label: "Products", icon: Package },
      { key: "brands", label: "Brands", icon: Tag },
      { key: "categories", label: "Categories", icon: Layers },
      { key: "subcategories", label: "Subcategories", icon: Layers },
    ]

  const Nav = () => (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const Icon = item.icon
        return (
          <button
            key={item.key}
            onClick={() => {
              setView(item.key)
              setMobileNavOpen(false)
            }}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
              view === item.key
                ? "bg-[#C9A961]/15 text-[#C9A961]"
                : "text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0B]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#1F1F23] bg-[#0D0D0F] px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {/* Mobile nav */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open navigation"
                className="inline-flex size-10 items-center justify-center rounded-md text-[#F5F1E8] hover:bg-[#1F1F23] lg:hidden"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-64 border-r border-[#1F1F23] bg-[#0D0D0F] p-4"
            >
              <SheetHeader className="mb-4 px-0">
                <SheetTitle className="font-serif text-lg text-[#C9A961]">
                  LUXURAA
                </SheetTitle>
              </SheetHeader>
              <Nav />
              <div className="my-4 h-px bg-[#1F1F23]" />
              <button
                onClick={() => goHome()}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
              >
                <Store className="size-4" />
                View Store
              </button>
              <button
                onClick={() =>
                  signOut({ redirect: false }).then(() => {
                    toast({ title: "Signed out" })
                    window.location.reload()
                  })
                }
                className="mt-auto flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
              >
                <LogOut className="size-4" />
                Sign Out
              </button>
            </SheetContent>
          </Sheet>
          <h1 className="font-serif text-lg font-semibold tracking-[0.15em] text-[#C9A961]">
            LUXURAA <span className="text-[#8A8580]">Admin</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[#8A8580] sm:inline">
            {email ?? "admin@luxuraa.in"}
          </span>
          <Button
            variant="ghost"
            onClick={() => goHome()}
            className="hidden h-9 px-3 text-xs uppercase tracking-wider text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#C9A961] sm:inline-flex"
          >
            <Store className="size-4" /> Store
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              signOut({ redirect: false }).then(() => {
                toast({ title: "Signed out" })
                window.location.reload()
              })
            }
            className="h-9 px-3 text-xs uppercase tracking-wider text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
          >
            <LogOut className="size-4" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#1F1F23] bg-[#0D0D0F] p-4 lg:flex lg:flex-col">
          <div className="flex-1">
            <Nav />
          </div>
          <div className="my-4 h-px bg-[#1F1F23]" />
          <button
            onClick={() => goHome()}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
          >
            <Store className="size-4" />
            View Store
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-x-hidden">
          <ScrollArea className="h-[calc(100vh-3.5rem)]">
            <div className="p-4 sm:p-6 lg:p-8">
              {view === "dashboard" && <DashboardView />}
              {view === "products" && (
                <ProductsView brands={brands} categories={categories} />
              )}
              {view === "brands" && <BrandsManager />}
              {view === "categories" && <CategoriesManager />}
              {view === "subcategories" && (
                <SubcategoriesManager categories={categories} />
              )}
            </div>
          </ScrollArea>
        </main>
      </div>
    </div>
  )
}

function DashboardView() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-lg bg-[#1F1F23]"
          />
        ))}
      </div>
    )
  }

  const cards = [
    { label: "Total Products", value: stats.totalProducts },
    { label: "Brands", value: stats.totalBrands },
    { label: "Categories", value: stats.totalCategories },
    { label: "Featured", value: stats.featuredCount },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-[#F5F1E8]">Dashboard</h2>
        <p className="text-sm text-[#8A8580]">
          An overview of your Luxuraa catalogue.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-lg border border-[#1F1F23] bg-[#111113] p-5"
          >
            <p className="text-xs uppercase tracking-widest text-[#8A8580]">
              {c.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#C9A961]">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[#1F1F23] bg-[#111113]">
        <div className="border-b border-[#1F1F23] px-5 py-4">
          <h3 className="font-serif text-lg text-[#F5F1E8]">
            Recent Products
          </h3>
        </div>
        <div className="divide-y divide-[#1F1F23]">
          {stats.recentProducts.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-[#8A8580]">
              No products yet.
            </p>
          )}
          {stats.recentProducts.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-4 px-5 py-3"
            >
              <div className="size-12 shrink-0 overflow-hidden rounded bg-[#1F1F23]">
                {p.images[0] && (
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[#F5F1E8]">{p.name}</p>
                <p className="text-xs text-[#8A8580]">
                  {p.brand?.name} · {p.category?.name}
                </p>
              </div>
              <span className="font-serif text-sm text-[#C9A961]">
                {formatINR(p.price)}
              </span>
              {p.isFeatured && (
                <Star className="size-4 fill-[#C9A961] text-[#C9A961]" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProductsView({
  brands,
  categories,
}: {
  brands: Brand[]
  categories: Category[]
}) {
  const { toast } = useToast()
  const [products, setProducts] = useState<SerializedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<SerializedProduct | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SerializedProduct | null>(
    null
  )

  const load = () => {
    setLoading(true)
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.items ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = products.filter((p) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand?.name.toLowerCase().includes(q) ||
      p.category?.name.toLowerCase().includes(q)
    )
  })

  const toggleField = async (
    p: SerializedProduct,
    field: "isFeatured" | "isActive"
  ) => {
    const newValue = !p[field]
    // Optimistic
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, [field]: newValue } : x))
    )
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: p.name,
          brandId: p.brandId,
          categoryId: p.categoryId,
          description: p.description ?? "",
          price: p.price,
          compareAtPrice: p.compareAtPrice ?? null,
          images: p.images,
          sizes: p.sizes,
          colors: p.colors,
          tags: p.tags,
          isFeatured: field === "isFeatured" ? newValue : p.isFeatured,
          isActive: field === "isActive" ? newValue : p.isActive,
        }),
      })
      if (!res.ok) throw new Error("Failed to update")
      toast({
        title: `${field === "isFeatured" ? "Featured" : "Active"} ${newValue ? "on" : "off"}`,
        description: p.name,
      })
    } catch (e) {
      // Revert
      setProducts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, [field]: !newValue } : x))
      )
      toast({
        title: "Error",
        description: String(e),
        variant: "destructive",
      })
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    try {
      const res = await fetch(`/api/admin/products/${target.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete")
      toast({ title: "Product deleted", description: target.name })
      setDeleteTarget(null)
      setProducts((prev) => prev.filter((p) => p.id !== target.id))
    } catch (e) {
      toast({
        title: "Error",
        description: String(e),
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#F5F1E8]">Products</h2>
          <p className="text-sm text-[#8A8580]">
            Manage your product catalogue.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978]"
        >
          <Plus className="size-4" /> Add Product
        </Button>
      </div>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..."
        className="max-w-md border-[#2A2A2E] bg-[#111113] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961]"
      />

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-md bg-[#1F1F23]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-[#1F1F23] bg-[#111113] py-12 text-center">
          <p className="text-sm text-[#8A8580]">No products found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#1F1F23]">
          {/* Desktop table */}
          <table className="hidden w-full md:table">
            <thead className="bg-[#0D0D0F]">
              <tr className="text-left text-[10px] uppercase tracking-wider text-[#8A8580]">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Brand</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F23] bg-[#111113]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#0D0D0F]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 shrink-0 overflow-hidden rounded bg-[#1F1F23]">
                        {p.images[0] && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <span className="line-clamp-1 text-sm text-[#F5F1E8]">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#C9A961]">
                    {p.brand?.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#8A8580]">
                    {p.category?.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#F5F1E8]">
                    {formatINR(p.price)}
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={p.isFeatured}
                      onCheckedChange={() => toggleField(p, "isFeatured")}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={p.isActive}
                      onCheckedChange={() => toggleField(p, "isActive")}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(p)
                          setFormOpen(true)
                        }}
                        className="inline-flex size-8 items-center justify-center rounded-md text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                        aria-label="Edit"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex size-8 items-center justify-center rounded-md text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#B23A48]"
                        aria-label="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="divide-y divide-[#1F1F23] md:hidden">
            {filtered.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3">
                <div className="size-12 shrink-0 overflow-hidden rounded bg-[#1F1F23]">
                  {p.images[0] && (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-[#F5F1E8]">{p.name}</p>
                  <p className="text-xs text-[#8A8580]">
                    {p.brand?.name} · {p.category?.name}
                  </p>
                  <p className="mt-1 text-xs text-[#C9A961]">
                    {formatINR(p.price)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => {
                      setEditing(p)
                      setFormOpen(true)
                    }}
                    className="inline-flex size-8 items-center justify-center rounded-md text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                    aria-label="Edit"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="inline-flex size-8 items-center justify-center rounded-md text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#B23A48]"
                    aria-label="Delete"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        brands={brands}
        categories={categories}
        initial={editing}
        onSaved={load}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent className="border-[#2A2A2E] bg-[#111113]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-lg text-[#F5F1E8]">
              Delete product?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A8580]">
              Are you sure you want to delete{" "}
              <span className="text-[#F5F1E8]">{deleteTarget?.name}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-[#B23A48] text-white hover:bg-[#9A2F3C]"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
