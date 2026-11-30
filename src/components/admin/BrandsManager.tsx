"use client"

import { useEffect, useState } from "react"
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
import { Loader2, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Brand = {
  id: string
  name: string
  slug: string
  description?: string | null
  logoUrl?: string | null
  productCount?: number
}

export function BrandsManager() {
  const { toast } = useToast()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [logoUrl, setLogoUrl] = useState("")

  const load = () => {
    setLoading(true)
    fetch("/api/admin/brands")
      .then((r) => r.json())
      .then((d) => setBrands(Array.isArray(d) ? d : []))
      .catch(() => setBrands([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const onSubmit = async () => {
    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" })
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          logoUrl: logoUrl.trim(),
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to create brand")
      }
      const created = await res.json().catch(() => null)
      toast({ title: "Brand created", description: name })
      // Optimistic update: add the new brand to the list immediately
      // without waiting for the slow full-list refresh
      if (created) {
        setBrands((prev) => [...prev, {
          id: created.id,
          name: created.name,
          slug: created.slug,
          description: description.trim() || null,
          logoUrl: logoUrl.trim() || null,
          productCount: 0,
        }].sort((a, b) => a.name.localeCompare(b.name)))
      }
      setName("")
      setDescription("")
      setLogoUrl("")
      setOpen(false)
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#F5F1E8]">Brands</h2>
          <p className="text-sm text-[#8A8580]">
            Manage the luxury maisons in your catalogue.
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978]"
        >
          <Plus className="size-4" /> Add Brand
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-md bg-[#1F1F23]"
            />
          ))}
        </div>
      ) : brands.length === 0 ? (
        <div className="rounded-lg border border-[#1F1F23] bg-[#111113] py-12 text-center">
          <p className="text-sm text-[#8A8580]">No brands yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <div
              key={b.id}
              className="rounded-lg border border-[#1F1F23] bg-[#111113] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg text-[#F5F1E8]">{b.name}</h3>
                <span className="rounded-full bg-[#1F1F23] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#8A8580]">
                  {b.productCount ?? 0} products
                </span>
              </div>
              {b.description && (
                <p className="mt-2 line-clamp-2 text-xs text-[#8A8580]">
                  {b.description}
                </p>
              )}
              <p className="mt-2 text-[10px] text-[#C9A961]">/{b.slug}</p>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-[#2A2A2E] bg-[#111113]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-[#F5F1E8]">
              Add Brand
            </DialogTitle>
            <DialogDescription className="text-[#8A8580]">
              Add a new luxury maison to the catalogue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Versace"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Description (optional)
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="1-2 sentence luxury-style description"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Logo URL (optional)
              </Label>
              <Input
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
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
              ) : (
                "Create Brand"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
