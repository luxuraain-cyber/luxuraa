"use client"

import { useEffect, useRef, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Plus,
  Trash2,
  X,
  Loader2,
  Image as ImageIcon,
  Upload,
  AlertCircle,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { SerializedProduct } from "@/lib/products"
import { cn } from "@/lib/utils"

type Brand = { id: string; name: string; slug: string }
type Category = { id: string; name: string; slug: string }
type Subcategory = { id: string; name: string; slug: string; categoryId: string }

const SUGGESTED_TAGS = [
  "bestseller",
  "new arrival",
  "premium",
  "mirror quality",
  "hot",
  "trending",
  "limited",
  "cod available",
]

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  brands: Brand[]
  categories: Category[]
  initial?: SerializedProduct | null
  onSaved: () => void
}

const EMPTY = {
  name: "",
  brandId: "",
  categoryId: "",
  gender: "unisex",
  subcategoryId: "",
  additionalCategories: [] as string[],
  additionalSubcategories: [] as string[],
  description: "",
  price: "",
  compareAtPrice: "",
  originalBoxPrice: "",
  images: [] as string[],
  sizes: [] as string[],
  colors: [] as { name: string; hex: string }[],
  tags: [] as string[],
  isFeatured: false,
  isActive: true,
}

export function ProductForm({
  open,
  onOpenChange,
  brands,
  categories,
  initial,
  onSaved,
}: Props) {
  const { toast } = useToast()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [newImage, setNewImage] = useState("")
  const [newSize, setNewSize] = useState("")
  const [newTag, setNewTag] = useState("")
  const [newColorName, setNewColorName] = useState("")
  const [newColorHex, setNewColorHex] = useState("#000000")

  // Fresh brands/categories fetched from the API every time the form opens.
  // This ensures newly-added brands (e.g. via Brands Manager) appear in the
  // dropdown immediately, without needing to refresh the page.
  const [freshBrands, setFreshBrands] = useState(brands)
  const [freshCategories, setFreshCategories] = useState(categories)
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])

  // Image upload state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingFiles, setUploadingFiles] = useState<
    { id: string; name: string; status: "uploading" | "error"; error?: string }[]
  >([])
  const [dragActive, setDragActive] = useState(false)

  // Fetch fresh brands + categories whenever the form opens
  useEffect(() => {
    if (!open) return
    fetch("/api/brands")
      .then((r) => r.json())
      .then((d) => setFreshBrands(Array.isArray(d) ? d : brands))
      .catch(() => setFreshBrands(brands))
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setFreshCategories(Array.isArray(d) ? d : categories))
      .catch(() => setFreshCategories(categories))
    fetch("/api/subcategories")
      .then((r) => r.json())
      .then((d) => setSubcategories(Array.isArray(d) ? d : []))
      .catch(() => setSubcategories([]))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // When category changes, reset subcategory selection
  const onCategoryChange = (catId: string) => {
    update("categoryId", catId)
    update("subcategoryId", "")
  }

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        name: initial.name,
        brandId: initial.brandId,
        categoryId: initial.categoryId,
        gender: initial.gender ?? "unisex",
        subcategoryId: initial.subcategoryId ?? "",
        additionalCategories: initial.additionalCategories ?? [],
        additionalSubcategories: initial.additionalSubcategories ?? [],
        description: initial.description ?? "",
        price: String(initial.price),
        compareAtPrice:
          initial.compareAtPrice != null ? String(initial.compareAtPrice) : "",
        originalBoxPrice:
          initial.originalBoxPrice != null ? String(initial.originalBoxPrice) : "",
        images: initial.images,
        sizes: initial.sizes,
        colors: initial.colors,
        tags: initial.tags,
        isFeatured: initial.isFeatured,
        isActive: initial.isActive,
      })
    } else {
      setForm({
        ...EMPTY,
        brandId: freshBrands[0]?.id ?? "",
        categoryId: freshCategories[0]?.id ?? "",
        gender: "unisex",
        subcategoryId: "",
        additionalCategories: [],
        additionalSubcategories: [],
      })
    }
    setNewImage("")
    setNewSize("")
    setNewTag("")
    setNewColorName("")
    setNewColorHex("#000000")
  }, [open, initial, freshBrands, freshCategories])

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }))

  const addImage = () => {
    const v = newImage.trim()
    if (!v) return
    update("images", [...form.images, v])
    setNewImage("")
  }
  const removeImage = (i: number) =>
    update(
      "images",
      form.images.filter((_, idx) => idx !== i)
    )

  const uploadOne = async (file: File) => {
    const id = `${file.name}-${file.size}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}`
    setUploadingFiles((prev) => [
      ...prev,
      { id, name: file.name, status: "uploading" },
    ])
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? "Upload failed")
      }
      update("images", [...form.images, data.url])
      setUploadingFiles((prev) => prev.filter((f) => f.id !== id))
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: "error", error: msg } : f
        )
      )
      toast({
        title: `Upload failed: ${file.name}`,
        description: msg,
        variant: "destructive",
      })
    }
  }

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return
    Array.from(files).forEach(uploadOne)
    // Reset input so the same file can be re-selected later
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const removeUploadingEntry = (id: string) =>
    setUploadingFiles((prev) => prev.filter((f) => f.id !== id))

  const addSize = () => {
    const v = newSize.trim()
    if (!v) return
    if (form.sizes.includes(v)) return
    update("sizes", [...form.sizes, v])
    setNewSize("")
  }
  const removeSize = (s: string) =>
    update(
      "sizes",
      form.sizes.filter((x) => x !== s)
    )

  const addTag = () => {
    const v = newTag.trim().toLowerCase()
    if (!v) return
    if (form.tags.includes(v)) return
    update("tags", [...form.tags, v])
    setNewTag("")
  }
  const removeTag = (t: string) =>
    update(
      "tags",
      form.tags.filter((x) => x !== t)
    )

  const addColor = () => {
    const name = newColorName.trim()
    if (!name) return
    update("colors", [...form.colors, { name, hex: newColorHex }])
    setNewColorName("")
    setNewColorHex("#000000")
  }
  const removeColor = (i: number) =>
    update(
      "colors",
      form.colors.filter((_, idx) => idx !== i)
    )

  const onSubmit = async () => {
    if (!form.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" })
      return
    }
    if (!form.brandId || !form.categoryId) {
      toast({ title: "Brand and category are required", variant: "destructive" })
      return
    }
    const price = Number(form.price)
    if (!Number.isFinite(price) || price < 0) {
      toast({ title: "Invalid price", variant: "destructive" })
      return
    }

    setSaving(true)
    const payload = {
      name: form.name.trim(),
      brandId: form.brandId,
      categoryId: form.categoryId,
      description: form.description.trim(),
      price,
      compareAtPrice:
        form.compareAtPrice && form.compareAtPrice !== ""
          ? Number(form.compareAtPrice)
          : null,
      originalBoxPrice:
        form.originalBoxPrice && form.originalBoxPrice !== ""
          ? Number(form.originalBoxPrice)
          : null,
      gender: form.gender,
      subcategoryId: form.subcategoryId || null,
      additionalCategories: form.additionalCategories,
      additionalSubcategories: form.additionalSubcategories,
      images: form.images,
      sizes: form.sizes,
      colors: form.colors,
      tags: form.tags,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    }

    try {
      const isEdit = !!initial
      const url = isEdit
        ? `/api/admin/products/${initial!.id}`
        : `/api/admin/products`
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to save product")
      }
      toast({
        title: isEdit ? "Product updated" : "Product created",
        description: form.name,
      })
      onSaved()
      onOpenChange(false)
    } catch (e) {
      toast({
        title: "Error",
        description: String(e),
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-hidden border-[#2A2A2E] bg-[#111113] p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-[#1F1F23] px-6 py-4">
          <DialogTitle className="font-serif text-xl text-[#F5F1E8]">
            {initial ? "Edit Product" : "Add Product"}
          </DialogTitle>
          <DialogDescription className="text-[#8A8580]">
            {initial
              ? "Update the product details below."
              : "Fill in the details below to create a new product."}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] lux-scroll">
          <div className="space-y-6 px-6 py-5">
            {/* Basic */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Name
              </Label>
              <Input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="e.g. Gucci GG Marmont Belt"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Brand
                </Label>
                <Select
                  value={form.brandId}
                  onValueChange={(v) => update("brandId", v)}
                >
                  <SelectTrigger className="w-full border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] focus-visible:border-[#C9A961]">
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent className="border-[#2A2A2E] bg-[#111113] text-[#F5F1E8]">
                    {freshBrands.map((b) => (
                      <SelectItem
                        key={b.id}
                        value={b.id}
                        className="focus:bg-[#1F1F23] focus:text-[#C9A961]"
                      >
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Category
                </Label>
                <Select
                  value={form.categoryId}
                  onValueChange={onCategoryChange}
                >
                  <SelectTrigger className="w-full border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] focus-visible:border-[#C9A961]">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="border-[#2A2A2E] bg-[#111113] text-[#F5F1E8]">
                    {freshCategories.map((c) => (
                      <SelectItem
                        key={c.id}
                        value={c.id}
                        className="focus:bg-[#1F1F23] focus:text-[#C9A961]"
                      >
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Subcategory dropdown (filtered by selected category) */}
            {form.categoryId && (
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Subcategory (optional)
                </Label>
                <Select
                  value={form.subcategoryId || "none"}
                  onValueChange={(v) => update("subcategoryId", v === "none" ? "" : v)}
                >
                  <SelectTrigger className="w-full border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] focus-visible:border-[#C9A961]">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent className="border-[#2A2A2E] bg-[#111113] text-[#F5F1E8]">
                    <SelectItem value="none" className="focus:bg-[#1F1F23] focus:text-[#C9A961]">
                      None
                    </SelectItem>
                    {subcategories
                      .filter((s) => s.categoryId === form.categoryId)
                      .map((s) => (
                        <SelectItem
                          key={s.id}
                          value={s.id}
                          className="focus:bg-[#1F1F23] focus:text-[#C9A961]"
                        >
                          {s.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {subcategories.filter((s) => s.categoryId === form.categoryId).length === 0 && (
                  <p className="text-[10px] text-[#8A8580]">
                    No subcategories for this category yet. Add them via the Subcategories manager.
                  </p>
                )}
              </div>
            )}

            {/* Additional Categories (multi-select) */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Additional Categories (optional)
              </Label>
              <p className="text-[10px] text-[#8A8580]">
                Show this product under multiple categories (e.g. Festive Offer, Christmas Décor)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {freshCategories
                  .filter((c) => c.id !== form.categoryId)
                  .map((c) => {
                    const active = form.additionalCategories.includes(c.slug)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          update(
                            "additionalCategories",
                            active
                              ? form.additionalCategories.filter((s) => s !== c.slug)
                              : [...form.additionalCategories, c.slug]
                          )
                        }}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider transition-all",
                          active
                            ? "border-[#C9A961] bg-[#C9A961]/15 text-[#C9A961]"
                            : "border-[#2A2A2E] text-[#8A8580] hover:border-[#C9A961]/50 hover:text-[#C9A961]"
                        )}
                      >
                        {c.name}
                      </button>
                    )
                  })}
              </div>
            </div>

            {/* Additional Subcategories (multi-select) */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Additional Subcategories (optional)
              </Label>
              <p className="text-[10px] text-[#8A8580]">
                Show under multiple subcategories (e.g. Sling Bags Under 999 + Sling Bags)
              </p>
              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-[#1F1F23] p-2">
                {subcategories.map((s) => {
                  const active = form.additionalSubcategories.includes(s.slug)
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        update(
                          "additionalSubcategories",
                          active
                            ? form.additionalSubcategories.filter((sl) => sl !== s.slug)
                            : [...form.additionalSubcategories, s.slug]
                        )
                      }}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider transition-all",
                        active
                          ? "border-[#C9A961] bg-[#C9A961]/15 text-[#C9A961]"
                          : "border-[#2A2A2E] text-[#8A8580] hover:border-[#C9A961]/50 hover:text-[#C9A961]"
                      )}
                    >
                      {s.name}
                    </button>
                  )
                })}
                {subcategories.length === 0 && (
                  <p className="text-[10px] text-[#8A8580]">No subcategories available.</p>
                )}
              </div>
            </div>

            {/* Gender selector */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Gender
              </Label>
              <div className="flex gap-2">
                {(["men", "women", "unisex"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => update("gender", g)}
                    className={cn(
                      "flex-1 rounded-md border px-4 py-2 text-xs uppercase tracking-wider transition-all",
                      form.gender === g
                        ? "border-[#C9A961] bg-[#C9A961] text-[#0A0A0B]"
                        : "border-[#2A2A2E] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961]"
                    )}
                  >
                    {g === "unisex" ? "Unisex" : g === "men" ? "Men" : "Women"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Description
              </Label>
              <Textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="2-3 sentence luxury-style description"
                rows={3}
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Price (₹)
                </Label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => update("price", e.target.value)}
                  placeholder="2499"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Compare At Price (₹, optional)
                </Label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={form.compareAtPrice}
                  onChange={(e) => update("compareAtPrice", e.target.value)}
                  placeholder="3999"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                />
              </div>
            </div>

            {/* Original Box Price (optional) */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Original Box Price (₹, optional)
              </Label>
              <Input
                type="number"
                inputMode="numeric"
                value={form.originalBoxPrice}
                onChange={(e) => update("originalBoxPrice", e.target.value)}
                placeholder="8499"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
              />
              <p className="text-[10px] text-[#8A8580]">
                Price with premium brand box (leave blank if same as normal)
              </p>
            </div>

            {/* Images */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Images
              </Label>

              {/* Upload dropzone */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  handleFilesSelected(e.dataTransfer.files)
                }}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors",
                  dragActive
                    ? "border-[#C9A961] bg-[#C9A961]/5"
                    : "border-[#2A2A2E] bg-[#0A0A0B] hover:border-[#C9A961]/60 hover:bg-[#111113]"
                )}
              >
                <Upload className="size-6 text-[#C9A961]" />
                <span className="text-sm font-medium text-[#F5F1E8]">
                  Click to upload or drag & drop
                </span>
                <span className="text-xs text-[#8A8580]">
                  PNG, JPG, WebP, AVIF, GIF · max 10 MB each · multiple files OK
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                multiple
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />

              {/* Upload progress / errors */}
              {uploadingFiles.length > 0 && (
                <div className="space-y-1">
                  {uploadingFiles.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 rounded-md border border-[#2A2A2E] bg-[#0A0A0B] px-3 py-2"
                    >
                      {f.status === "uploading" ? (
                        <Loader2 className="size-4 animate-spin text-[#C9A961]" />
                      ) : (
                        <AlertCircle className="size-4 text-red-400" />
                      )}
                      <span className="flex-1 truncate text-xs text-[#F5F1E8]">
                        {f.name}
                      </span>
                      {f.status === "uploading" ? (
                        <span className="text-xs text-[#8A8580]">
                          Uploading…
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => removeUploadingEntry(f.id)}
                          className="text-[#8A8580] hover:text-[#F5F1E8]"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Manual URL paste (fallback) */}
              <div className="flex items-center gap-2 pt-1">
                <div className="h-px flex-1 bg-[#1F1F23]" />
                <span className="text-[10px] uppercase tracking-widest text-[#8A8580]">
                  or paste URL
                </span>
                <div className="h-px flex-1 bg-[#1F1F23]" />
              </div>
              <div className="flex gap-2">
                <Input
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addImage()
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addImage}
                  variant="outline"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                >
                  <Plus className="size-4" /> Add
                </Button>
              </div>

              {/* Thumbnail grid */}
              {form.images.length > 0 && (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {form.images.map((img, i) => (
                    <div
                      key={i}
                      className="group relative aspect-square overflow-hidden rounded-md border border-[#2A2A2E] bg-[#0A0A0B]"
                    >
                      {img ? (
                        <img
                          src={img}
                          alt={`Image ${i + 1}`}
                          referrerPolicy="no-referrer"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-[#8A8580]">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded bg-[#0A0A0B]/80 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sizes */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Sizes
              </Label>
              <div className="flex gap-2">
                <Input
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder="e.g. 42 or One Size"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addSize()
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addSize}
                  variant="outline"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                >
                  <Plus className="size-4" /> Add
                </Button>
              </div>
              {form.sizes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.sizes.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2E] bg-[#0A0A0B] px-3 py-1 text-xs text-[#F5F1E8]"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => removeSize(s)}
                        className="text-[#8A8580] hover:text-[#C9A961]"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Colors */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Colors
              </Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="size-10 shrink-0 cursor-pointer rounded border border-[#2A2A2E] bg-[#0A0A0B]"
                  aria-label="Color hex"
                />
                <Input
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="e.g. Black"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addColor()
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addColor}
                  variant="outline"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                >
                  <Plus className="size-4" /> Add
                </Button>
              </div>
              {form.colors.length > 0 && (
                <div className="space-y-2">
                  {form.colors.map((c, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-md border border-[#2A2A2E] bg-[#0A0A0B] p-2"
                    >
                      <div
                        className="size-7 rounded-full border border-[#2A2A2E]"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="flex-1 text-sm text-[#F5F1E8]">
                        {c.name}
                      </span>
                      <span className="text-xs text-[#8A8580]">{c.hex}</span>
                      <button
                        type="button"
                        onClick={() => removeColor(i)}
                        className="text-[#8A8580] hover:text-[#C9A961]"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Tags
              </Label>
              {/* Quick-select suggested tags */}
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_TAGS.map((t) => {
                  const active = form.tags.includes(t)
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => (active ? removeTag(t) : update("tags", [...form.tags, t]))}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-wider transition-all",
                        active
                          ? "border-[#C9A961] bg-[#C9A961]/15 text-[#C9A961]"
                          : "border-[#2A2A2E] text-[#8A8580] hover:border-[#C9A961]/50 hover:text-[#C9A961]"
                      )}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
              {/* Manual tag input */}
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Type a custom tag..."
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addTag()
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addTag}
                  variant="outline"
                  className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23] hover:text-[#C9A961]"
                >
                  <Plus className="size-4" /> Add
                </Button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2E] bg-[#0A0A0B] px-3 py-1 text-xs uppercase tracking-wider text-[#C9A961]"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTag(t)}
                        className="text-[#8A8580] hover:text-[#C9A961]"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-2 gap-4 border-t border-[#1F1F23] pt-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Featured
                </Label>
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => update("isFeatured", v)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                  Active
                </Label>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => update("isActive", v)}
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="border-t border-[#1F1F23] px-6 py-4">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={saving}
            className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978] disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving...
              </>
            ) : initial ? (
              "Update Product"
            ) : (
              "Create Product"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
