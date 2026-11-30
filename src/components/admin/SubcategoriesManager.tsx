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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2, Plus, Trash2, Pencil } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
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

type Category = { id: string; name: string; slug: string }
type Subcategory = {
  id: string
  name: string
  slug: string
  categoryId: string
  productCount?: number
}

export function SubcategoriesManager({
  categories,
}: {
  categories: Category[]
}) {
  const { toast } = useToast()
  const [subs, setSubs] = useState<Subcategory[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState("")
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "")
  const [deleteTarget, setDeleteTarget] = useState<Subcategory | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editTarget, setEditTarget] = useState<Subcategory | null>(null)
  const [editName, setEditName] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  const load = () => {
    setLoading(true)
    fetch("/api/subcategories")
      .then((r) => r.json())
      .then((d) => setSubs(Array.isArray(d) ? d : []))
      .catch(() => setSubs([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const saveEdit = async () => {
    if (!editTarget || !editName.trim()) return
    setSavingEdit(true)
    try {
      const res = await fetch(`/api/admin/subcategories/${editTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim() }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to update")
      }
      toast({ title: "Subcategory updated", description: editName.trim() })
      setSubs((prev) => prev.map((s) => s.id === editTarget.id ? { ...s, name: editName.trim() } : s).sort((a, b) => a.name.localeCompare(b.name)))
      setEditTarget(null)
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" })
    } finally {
      setSavingEdit(false)
    }
  }

  const onSubmit = async () => {
    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" })
      return
    }
    if (!categoryId) {
      toast({ title: "Select a category", variant: "destructive" })
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/admin/subcategories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), categoryId }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to create subcategory")
      }
      const created = await res.json().catch(() => null)
      toast({ title: "Subcategory created", description: name })
      if (created) {
        setSubs((prev) => [...prev, {
          id: created.id, name: created.name, slug: created.slug,
          categoryId: created.categoryId, productCount: 0,
        }].sort((a, b) => a.name.localeCompare(b.name)))
      }
      setName("")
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

  const catName = (cid: string) =>
    categories.find((c) => c.id === cid)?.name ?? "—"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#F5F1E8]">Subcategories</h2>
          <p className="text-sm text-[#8A8580]">
            Add subcategories (e.g. Wallets, Trolley Bags) under each category.
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978]"
        >
          <Plus className="size-4" /> Add Subcategory
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-md bg-[#1F1F23]" />
          ))}
        </div>
      ) : subs.length === 0 ? (
        <div className="rounded-lg border border-[#1F1F23] bg-[#111113] py-12 text-center">
          <p className="text-sm text-[#8A8580]">No subcategories yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subs.map((s) => (
            <div
              key={s.id}
              className="group relative rounded-lg border border-[#1F1F23] bg-[#111113] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg text-[#F5F1E8]">{s.name}</h3>
                <span className="rounded-full bg-[#1F1F23] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#8A8580]">
                  {s.productCount ?? 0} products
                </span>
              </div>
              <p className="mt-2 text-xs text-[#C9A961]">
                Under: {catName(s.categoryId)}
              </p>
              <p className="mt-1 text-[10px] text-[#8A8580]">/{s.slug}</p>
              <button
                onClick={() => setDeleteTarget(s)}
                className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-md text-[#8A8580] opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                title="Delete subcategory"
              >
                <Trash2 className="size-3.5" />
              </button>
              <button
                onClick={() => { setEditTarget(s); setEditName(s.name) }}
                className="absolute right-10 top-2 inline-flex size-7 items-center justify-center rounded-md text-[#8A8580] opacity-0 transition-all hover:bg-[#C9A961]/10 hover:text-[#C9A961] group-hover:opacity-100"
                title="Edit subcategory"
              >
                <Pencil className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-[#2A2A2E] bg-[#111113]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-[#F5F1E8]">
              Add Subcategory
            </DialogTitle>
            <DialogDescription className="text-[#8A8580]">
              e.g. "Wallets" under Bags, "Trolley Bags" under Bags
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Parent Category
              </Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="w-full border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8]">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="border-[#2A2A2E] bg-[#111113] text-[#F5F1E8]">
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Subcategory Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Wallets"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-[#8A8580]">
              Cancel
            </Button>
            <Button
              onClick={onSubmit}
              disabled={saving}
              className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <AlertDialogContent className="border-[#2A2A2E] bg-[#111113]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-lg text-[#F5F1E8]">
              Delete &quot;{deleteTarget?.name}&quot;?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A8580]">
              Products using this subcategory will have it cleared. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteTarget) return
                setDeleting(true)
                try {
                  const res = await fetch(`/api/admin/subcategories/${deleteTarget.id}`, { method: "DELETE" })
                  if (!res.ok) {
                    const err = await res.json().catch(() => ({}))
                    throw new Error(err.error ?? "Failed to delete")
                  }
                  toast({ title: "Subcategory deleted", description: deleteTarget.name })
                  setSubs((prev) => prev.filter((s) => s.id !== deleteTarget.id))
                  setDeleteTarget(null)
                } catch (e) {
                  toast({ title: "Error", description: String(e), variant: "destructive" })
                } finally {
                  setDeleting(false)
                }
              }}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit dialog */}
      <Dialog open={!!editTarget} onOpenChange={(v) => !v && setEditTarget(null)}>
        <DialogContent className="max-w-sm border-[#2A2A2E] bg-[#111113]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-[#F5F1E8]">
              Edit Subcategory
            </DialogTitle>
            <DialogDescription className="text-[#8A8580]">
              Rename &quot;{editTarget?.name}&quot;
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
              Name
            </Label>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] focus-visible:border-[#C9A961]"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); saveEdit() } }}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditTarget(null)} className="text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]">
              Cancel
            </Button>
            <Button onClick={saveEdit} disabled={savingEdit || !editName.trim()} className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978] disabled:opacity-60">
              {savingEdit ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
