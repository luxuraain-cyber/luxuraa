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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Plus, Trash2, Pencil } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Category = {
  id: string
  name: string
  slug: string
  productCount?: number
}

export function CategoriesManager() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [editName, setEditName] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  const load = () => {
    setLoading(true)
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : []))
      .catch(() => setCategories([]))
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
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to create category")
      }
      const created = await res.json().catch(() => null)
      toast({ title: "Category created", description: name })
      if (created) {
        setCategories((prev) => [...prev, {
          id: created.id, name: created.name, slug: created.slug, productCount: 0,
        }].sort((a, b) => a.name.localeCompare(b.name)))
      }
      setName("")
      setOpen(false)
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const saveEdit = async () => {
    if (!editTarget || !editName.trim()) return
    setSavingEdit(true)
    try {
      const res = await fetch(`/api/admin/categories/${editTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim() }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to update")
      }
      toast({ title: "Category updated", description: editName.trim() })
      setCategories((prev) => prev.map((c) => c.id === editTarget.id ? { ...c, name: editName.trim() } : c).sort((a, b) => a.name.localeCompare(b.name)))
      setEditTarget(null)
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" })
    } finally {
      setSavingEdit(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? "Failed to delete")
      }
      toast({ title: "Category deleted", description: deleteTarget.name })
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#F5F1E8]">Categories</h2>
          <p className="text-sm text-[#8A8580]">Manage the product categories.</p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978]"
        >
          <Plus className="size-4" /> Add Category
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-md bg-[#1F1F23]" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-lg border border-[#1F1F23] bg-[#111113] py-12 text-center">
          <p className="text-sm text-[#8A8580]">No categories yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <div
              key={c.id}
              className="group relative rounded-lg border border-[#1F1F23] bg-[#111113] p-4"
            >
              <h3 className="font-serif text-base text-[#F5F1E8]">{c.name}</h3>
              <p className="mt-1 text-[10px] text-[#C9A961]">/{c.slug}</p>
              <p className="mt-2 text-xs text-[#8A8580]">
                {c.productCount ?? 0} products
              </p>
              <button
                onClick={() => setDeleteTarget(c)}
                className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-md text-[#8A8580] opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                title="Delete category"
              >
                <Trash2 className="size-3.5" />
              </button>
              <button
                onClick={() => { setEditTarget(c); setEditName(c.name) }}
                className="absolute right-10 top-2 inline-flex size-7 items-center justify-center rounded-md text-[#8A8580] opacity-0 transition-all hover:bg-[#C9A961]/10 hover:text-[#C9A961] group-hover:opacity-100"
                title="Edit category"
              >
                <Pencil className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm border-[#2A2A2E] bg-[#111113]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-[#F5F1E8]">
              Add Category
            </DialogTitle>
            <DialogDescription className="text-[#8A8580]">
              Add a new product category.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-[#F5F1E8]">
              Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hats"
              className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961]"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  onSubmit()
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-[#8A8580] hover:bg-[#1F1F23] hover:text-[#F5F1E8]">
              Cancel
            </Button>
            <Button
              onClick={onSubmit}
              disabled={saving}
              className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Saving...
                </>
              ) : (
                "Create Category"
              )}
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
              {deleteTarget && (deleteTarget.productCount ?? 0) > 0 ? (
                <span className="text-red-400">
                  This category has {deleteTarget.productCount} products. You must remove or reassign those products before deleting.
                </span>
              ) : (
                "This will also delete all subcategories under it. Products in this category will need to be reassigned. This action cannot be undone."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] hover:bg-[#1F1F23]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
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
              Edit Category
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
            <Button
              onClick={saveEdit}
              disabled={savingEdit || !editName.trim()}
              className="bg-[#C9A961] text-[#0A0A0B] hover:bg-[#D4B978] disabled:opacity-60"
            >
              {savingEdit ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
