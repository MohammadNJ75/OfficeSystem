"use client"

import useSWR from "swr"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Radio, Tv, Search, Plus, Eye, Trash2 } from "lucide-react"
import { useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { useAuth } from "@/lib/auth-context"
import { statusLabels, statusColors, canCreateRequest } from "@/lib/store"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function RequestsListPage() {
  const { user } = useAuth()
  const { data, isLoading, mutate } = useSWR("/api/requests", fetcher)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const showCreate = user ? canCreateRequest(user.role) : false

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/requests/${deleteId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("درخواست حذف شد")
        mutate()
      }
    } catch {
      toast.error("خطا در حذف درخواست")
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  if (isLoading || !data || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    )
  }

  const requests = data.requests || []

  // Filter based on role - security only sees WAREHOUSE_APPROVED and COMPLETED
  let visibleRequests = requests
  if (user.role === "SECURITY") {
    visibleRequests = requests.filter(
      (r: { status: string }) => r.status === "WAREHOUSE_APPROVED" || r.status === "COMPLETED"
    )
  }

  const filtered = visibleRequests.filter(
    (req: { programName: string; type: string; status: string; id: string }) => {
      const matchSearch =
        search === "" ||
        req.programName?.toLowerCase().includes(search.toLowerCase()) ||
        req.id.toLowerCase().includes(search.toLowerCase())
      const matchType = typeFilter === "all" || req.type === typeFilter
      const matchStatus = statusFilter === "all" || req.status === statusFilter
      return matchSearch && matchType && matchStatus
    }
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">لیست درخواست‌ها</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} درخواست
          </p>
        </div>
        {showCreate && (
          <div className="flex gap-2">
            <Link href="/requests/new/video-portal">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90" size="sm">
                <Plus className="size-4" />
                ویدنو پرتال
              </Button>
            </Link>
            <Link href="/requests/new/tv-studio">
              <Button variant="secondary" size="sm" className="gap-2">
                <Plus className="size-4" />
                استودیو
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام برنامه یا شماره..."
            className="pr-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-secondary/50 border-border/50 text-foreground">
            <SelectValue placeholder="نوع آفیش" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه انواع</SelectItem>
            <SelectItem value="VIDEO_PORTAL">ویدنو پرتال</SelectItem>
            <SelectItem value="TV_STUDIO">استودیو تلویزیونی</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-secondary/50 border-border/50 text-foreground">
            <SelectValue placeholder="وضعیت" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>
            <SelectItem value="NEW">جدید</SelectItem>
            <SelectItem value="TECH_MANAGER_APPROVED">تایید مدیر فنی</SelectItem>
            <SelectItem value="WAREHOUSE_APPROVED">تایید انبار فنی</SelectItem>
            <SelectItem value="COMPLETED">تکمیل شده</SelectItem>
            <SelectItem value="REJECTED">رد شده</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="border-border/50 bg-card/60 backdrop-blur">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="size-16 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
              <Search className="size-6 text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium">درخواستی یافت نشد</p>
            <p className="text-sm text-muted-foreground mt-1">
              لطفا فیلترها را تغییر دهید
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(
            (req: {
              id: string
              programName: string
              type: string
              status: string
              createdAt: string
            }) => (
              <Card
                key={req.id}
                className="border-border/50 bg-card/60 backdrop-blur transition-colors hover:bg-card/80"
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        req.type === "VIDEO_PORTAL"
                          ? "bg-sky-500/10"
                          : "bg-emerald-500/10"
                      }`}
                    >
                      {req.type === "VIDEO_PORTAL" ? (
                        <Radio className="size-4 text-sky-400" />
                      ) : (
                        <Tv className="size-4 text-emerald-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">
                          {req.programName}
                        </p>
                        <Badge
                          className={`${statusColors[req.status as keyof typeof statusColors]} border-0 text-[10px] shrink-0`}
                        >
                          {statusLabels[req.status as keyof typeof statusLabels]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        <span className="inline-block ml-3">
                          {req.type === "VIDEO_PORTAL"
                            ? "ویدنو پرتال"
                            : "استودیو تلویزیونی"}
                        </span>
                        <span className="inline-block ml-3">
                          {req.id}
                        </span>
                        <span>{req.createdAt}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link href={`/requests/${req.id}`}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-primary"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </Link>
                    {(user.role === "ADMIN" || user.role === "SIMA_COORDINATOR") && req.status === "NEW" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteId(req.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">حذف درخواست</DialogTitle>
            <DialogDescription>
              آیا از حذف این درخواست اطمینان دارید؟ این عمل غیرقابل بازگشت است.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="secondary">انصراف</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white"
            >
              {deleting ? "در حال حذف..." : "حذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
