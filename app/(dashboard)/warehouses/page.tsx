"use client"

import useSWR from "swr"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Warehouse, Plus, Package, MapPin, User, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function WarehousesPage() {
  const { data, isLoading, mutate } = useSWR("/api/warehouses", fetcher)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState("")
  const [newLocation, setNewLocation] = useState("")
  const [creating, setCreating] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleCreate = async () => {
    if (!newName.trim()) {
      toast.error("نام انبار الزامی است")
      return
    }
    setCreating(true)
    try {
      const res = await fetch("/api/warehouses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, location: newLocation }),
      })
      if (res.ok) {
        toast.success("انبار جدید ایجاد شد")
        setShowCreate(false)
        setNewName("")
        setNewLocation("")
        mutate()
      }
    } catch {
      toast.error("خطا در ایجاد انبار")
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const res = await fetch(`/api/warehouses/${deleteId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("انبار حذف شد")
        mutate()
      }
    } catch {
      toast.error("خطا در حذف انبار")
    } finally {
      setDeleteId(null)
    }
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

  const warehouses = data.warehouses || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">مدیریت انبارها</h1>
          <p className="text-sm text-muted-foreground">{warehouses.length} انبار ثبت شده</p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" />
          انبار جدید
        </Button>
      </div>

      {warehouses.length === 0 ? (
        <Card className="border-border/50 bg-card/60 backdrop-blur">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="size-16 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
              <Warehouse className="size-6 text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium">انباری ثبت نشده است</p>
            <p className="text-sm text-muted-foreground mt-1">اولین انبار خود را ایجاد کنید</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {warehouses.map(
            (wh: {
              id: string
              name: string
              location: string
              products: { id: string }[]
              keeper?: { fullName: string }
            }) => (
              <Card key={wh.id} className="border-border/50 bg-card/80 backdrop-blur">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                        <Warehouse className="size-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{wh.name}</h3>
                        {wh.location && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <MapPin className="size-3 text-muted-foreground" />
                            <span className="text-[11px] text-muted-foreground">{wh.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteId(wh.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Package className="size-3.5" />
                      <span>{wh.products.length} محصول</span>
                    </div>
                    {wh.keeper && (
                      <div className="flex items-center gap-1.5">
                        <User className="size-3.5" />
                        <span>انباردار: {wh.keeper.fullName}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Link href={`/warehouses/${wh.id}`} className="flex-1">
                      <Button variant="secondary" size="sm" className="w-full gap-1.5">
                        <Package className="size-3.5" />
                        مشاهده محصولات
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">ایجاد انبار جدید</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">نام انبار *</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="مثلا: انبار تجهیزات نوری"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">محل انبار</Label>
              <Input
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="مثلا: طبقه همکف"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="secondary">انصراف</Button>
            </DialogClose>
            <Button onClick={handleCreate} disabled={creating} className="bg-primary text-primary-foreground">
              {creating ? "در حال ایجاد..." : "ایجاد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">حذف انبار</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">آیا از حذف این انبار اطمینان دارید؟</p>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="secondary">انصراف</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} className="bg-destructive text-white">
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
