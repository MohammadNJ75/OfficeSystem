"use client"

import useSWR from "swr"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { ArrowRight, Package, Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function WarehouseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, mutate } = useSWR(`/api/warehouses/${id}`, fetcher)
  const [showAdd, setShowAdd] = useState(false)
  const [editProduct, setEditProduct] = useState<{id:string;name:string;quantity:number;unit:string;description:string} | null>(null)
  const [form, setForm] = useState({ name: "", quantity: "", unit: "عدد", description: "" })
  const [saving, setSaving] = useState(false)

  const resetForm = () => setForm({ name: "", quantity: "", unit: "عدد", description: "" })

  const handleAdd = async () => {
    if (!form.name.trim()) { toast.error("نام محصول الزامی است"); return }
    setSaving(true)
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) || 0, warehouseId: id }),
      })
      if (res.ok) { toast.success("محصول اضافه شد"); setShowAdd(false); resetForm(); mutate() }
    } catch { toast.error("خطا") }
    finally { setSaving(false) }
  }

  const handleEdit = async () => {
    if (!editProduct) return
    setSaving(true)
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editProduct.id, name: form.name, quantity: Number(form.quantity) || 0, unit: form.unit, description: form.description }),
      })
      if (res.ok) { toast.success("محصول ویرایش شد"); setEditProduct(null); resetForm(); mutate() }
    } catch { toast.error("خطا") }
    finally { setSaving(false) }
  }

  const handleDelete = async (productId: string) => {
    try {
      const res = await fetch(`/api/products?id=${productId}`, { method: "DELETE" })
      if (res.ok) { toast.success("محصول حذف شد"); mutate() }
    } catch { toast.error("خطا") }
  }

  const openEdit = (p: {id:string;name:string;quantity:number;unit:string;description:string}) => {
    setEditProduct(p)
    setForm({ name: p.name, quantity: String(p.quantity), unit: p.unit, description: p.description })
  }

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    )
  }

  const products = data.products || []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/warehouses">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <ArrowRight className="size-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">{data.name}</h1>
          <p className="text-xs text-muted-foreground">{data.location} - {products.length} محصول</p>
        </div>
        <Button onClick={() => { resetForm(); setShowAdd(true) }} className="gap-2 bg-primary text-primary-foreground" size="sm">
          <Plus className="size-4" />
          محصول جدید
        </Button>
      </div>

      {products.length === 0 ? (
        <Card className="border-border/50 bg-card/60 backdrop-blur">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="size-8 text-muted-foreground mb-3" />
            <p className="text-foreground font-medium">محصولی در این انبار ثبت نشده</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-secondary/30">
                <th className="p-3 text-right text-foreground font-medium">نام محصول</th>
                <th className="p-3 text-center text-foreground font-medium w-24">تعداد</th>
                <th className="p-3 text-center text-foreground font-medium w-20">واحد</th>
                <th className="p-3 text-right text-foreground font-medium">توضیحات</th>
                <th className="p-3 text-center text-foreground font-medium w-24">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p: {id:string;name:string;quantity:number;unit:string;description:string}) => (
                <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="p-3 text-foreground">{p.name}</td>
                  <td className="p-3 text-center text-foreground font-bold">{p.quantity}</td>
                  <td className="p-3 text-center text-muted-foreground">{p.unit}</td>
                  <td className="p-3 text-muted-foreground text-xs">{p.description || "-"}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-primary" onClick={() => openEdit(p)}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p.id)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showAdd || !!editProduct} onOpenChange={() => { setShowAdd(false); setEditProduct(null); resetForm() }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">{editProduct ? "ویرایش محصول" : "افزودن محصول جدید"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">نام محصول *</Label>
              <Input value={form.name} onChange={(e) => setForm(f => ({...f, name: e.target.value}))} placeholder="نام محصول" className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">تعداد</Label>
                <Input type="number" value={form.quantity} onChange={(e) => setForm(f => ({...f, quantity: e.target.value}))} placeholder="0" className="bg-secondary/50 border-border/50 text-foreground" dir="ltr" />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">واحد</Label>
                <Input value={form.unit} onChange={(e) => setForm(f => ({...f, unit: e.target.value}))} placeholder="عدد" className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">توضیحات</Label>
              <Input value={form.description} onChange={(e) => setForm(f => ({...f, description: e.target.value}))} placeholder="توضیحات" className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild><Button variant="secondary">انصراف</Button></DialogClose>
            <Button onClick={editProduct ? handleEdit : handleAdd} disabled={saving} className="bg-primary text-primary-foreground">
              {saving ? "در حال ذخیره..." : editProduct ? "ذخیره تغییرات" : "افزودن"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
