"use client"

import useSWR from "swr"
import { useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Radio, Tv, Printer, CheckCircle2, XCircle } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import {
  statusLabels,
  statusColors,
  canApproveTechManager,
  canApproveWarehouse,
  canApproveSecurity,
} from "@/lib/store"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function InfoRow({ label, value }: { label: string; value: string | undefined }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2 py-2 border-b border-border/30">
      <span className="text-xs text-muted-foreground shrink-0 w-32">{label}:</span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  )
}

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { data: req, isLoading, mutate } = useSWR(`/api/requests/${id}`, fetcher)

  const handleStatusChange = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        const messages: Record<string, string> = {
          TECH_MANAGER_APPROVED: "درخواست توسط مدیر فنی تایید شد",
          WAREHOUSE_APPROVED: "درخواست توسط انبار فنی تایید شد",
          COMPLETED: "درخواست توسط حراست تایید و تکمیل شد",
          REJECTED: "درخواست رد شد",
        }
        toast.success(messages[newStatus] || "وضعیت تغییر کرد")
        mutate()
      }
    } catch {
      toast.error("خطا در تغییر وضعیت")
    }
  }

  if (isLoading || !req || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    )
  }

  if (req.error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <p className="text-foreground font-medium">درخواست یافت نشد</p>
          <Link href="/requests">
            <Button variant="secondary">بازگشت</Button>
          </Link>
        </div>
      </div>
    )
  }

  const isVideoPortal = req.type === "VIDEO_PORTAL"
  const role = user.role

  // Determine which approval buttons to show
  const canTechApprove = canApproveTechManager(role) && req.status === "NEW"
  const canWarehouseApprove = canApproveWarehouse(role) && req.status === "TECH_MANAGER_APPROVED"
  const canSecurityApprove = canApproveSecurity(role) && req.status === "WAREHOUSE_APPROVED"
  const canReject = (canTechApprove || canWarehouseApprove || canSecurityApprove)

  // Status workflow visualization
  const statusSteps = [
    { key: "NEW", label: "جدید" },
    { key: "TECH_MANAGER_APPROVED", label: "تایید مدیر فنی" },
    { key: "WAREHOUSE_APPROVED", label: "تایید انبار فنی" },
    { key: "COMPLETED", label: "تکمیل شده" },
  ]
  const currentStepIndex = statusSteps.findIndex((s) => s.key === req.status)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/requests">
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <ArrowRight className="size-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div
              className={`flex size-10 items-center justify-center rounded-lg ${
                isVideoPortal ? "bg-sky-500/10" : "bg-emerald-500/10"
              }`}
            >
              {isVideoPortal ? (
                <Radio className="size-5 text-sky-400" />
              ) : (
                <Tv className="size-5 text-emerald-400" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-foreground">
                  {req.programName}
                </h1>
                <Badge className={`${statusColors[req.status as keyof typeof statusColors]} border-0 text-xs`}>
                  {statusLabels[req.status as keyof typeof statusLabels]}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {isVideoPortal ? "آفیش ویدنو پرتال" : "آفیش استودیو تلویزیونی"}{" "}
                - {req.id}
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 text-muted-foreground"
          onClick={() => window.print()}
        >
          <Printer className="size-4" />
          چاپ
        </Button>
      </div>

      {/* Status Workflow Progress */}
      {req.status !== "REJECTED" && (
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              {statusSteps.map((step, i) => {
                const isCompleted = i <= currentStepIndex
                const isCurrent = i === currentStepIndex
                return (
                  <div key={step.key} className="flex flex-1 items-center">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                          isCompleted
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-muted-foreground"
                        } ${isCurrent ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""}`}
                      >
                        {i + 1}
                      </div>
                      <span className={`text-[10px] text-center ${isCompleted ? "text-primary" : "text-muted-foreground"}`}>
                        {step.label}
                      </span>
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-2 ${
                          i < currentStepIndex ? "bg-primary" : "bg-border"
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      <Card className="border-border/50 bg-card/80 backdrop-blur overflow-hidden">
        <div className="bg-primary/5 border-b border-border/50 py-4 text-center">
          <p className="text-sm font-semibold text-primary">بسمه تعالی</p>
          <h2 className="text-lg font-bold text-foreground mt-1">
            {isVideoPortal ? "آفیش ویدنو پرتال" : "آفیش استودیو تلویزیونی"}
          </h2>
        </div>

        <CardContent className="p-6">
          {isVideoPortal ? (
            <div className="space-y-1">
              <InfoRow label="نام برنامه" value={req.programName} />
              <InfoRow label="ساعت" value={req.time} />
              <InfoRow label="روز" value={req.day} />
              <InfoRow label="نشانی" value={req.address} />
              <InfoRow label="تهیه کننده" value={req.producer} />
              <InfoRow label="کارگردان" value={req.director} />
              <InfoRow label="دستیار تهیه" value={req.productionAssistant} />
              <InfoRow label="تصویربردار" value={req.cameraman} />
              <InfoRow label="صدابردار" value={req.soundEngineer} />
              <InfoRow label="دستیار فنی پرتال" value={req.portalTechAssistant} />
              <InfoRow label="ترابری" value={req.transportation} />
              <InfoRow label="وسایل مورد نیاز" value={req.requiredEquipment} />
              <div className="border-t border-border/50 mt-4 pt-4">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">تاییدیه‌ها</h3>
                <InfoRow label="مسئول هماهنگی" value={req.coordinationManager} />
                <InfoRow label="مسئول واحد فنی" value={req.techUnitManager} />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-4">
                <Badge variant="outline" className="text-foreground border-border/50">
                  {req.broadcastType === "PRODUCTION" ? "تولید" : "پخش"}
                </Badge>
                <Badge variant="outline" className="text-foreground border-border/50">
                  {req.routineType === "ROUTINE" ? "روتین" : "غیرروتین"}
                </Badge>
                <Badge variant="outline" className="text-foreground border-border/50">
                  {req.recordingType === "LIVE" ? "زنده" : "ضبط"}
                </Badge>
              </div>

              <div className="space-y-1">
                <InfoRow label="نام برنامه" value={req.programName} />
                <InfoRow label="تهیه کننده" value={req.producer} />
                <InfoRow label="تاریخ درخواست" value={req.requestDate} />
                <InfoRow label="تاریخ صدور" value={req.issueDate} />
                <InfoRow label="تاریخ اجرا" value={req.executionDate} />
                <InfoRow label="ارتباط مستقیم با" value={req.directConnectionWith} />
              </div>

              {req.crewTable && req.crewTable.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-primary mb-3">جدول عوامل</h3>
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-border/50 bg-secondary/30">
                            <th className="p-2 text-right text-foreground font-medium text-xs">عنوان</th>
                            <th className="p-2 text-right text-foreground font-medium text-xs">نام</th>
                            <th className="p-2 text-center text-foreground font-medium text-xs w-12">از</th>
                            <th className="p-2 text-center text-foreground font-medium text-xs w-12">تا</th>
                          </tr>
                        </thead>
                        <tbody>
                          {req.crewTable.map(
                            (row: { title: string; fullName: string; timeFrom: string; timeTo: string }, i: number) => (
                              <tr key={i} className="border-b border-border/30">
                                <td className="p-2 text-foreground text-xs">{row.title}</td>
                                <td className="p-2 text-foreground text-xs">{row.fullName || "-"}</td>
                                <td className="p-2 text-center text-foreground text-xs">{row.timeFrom || "-"}</td>
                                <td className="p-2 text-center text-foreground text-xs">{row.timeTo || "-"}</td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                    {req.rightCrewTable && req.rightCrewTable.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-border/50 bg-secondary/30">
                              <th className="p-2 text-right text-foreground font-medium text-xs">عنوان</th>
                              <th className="p-2 text-right text-foreground font-medium text-xs">نام</th>
                              <th className="p-2 text-center text-foreground font-medium text-xs w-12">از</th>
                              <th className="p-2 text-center text-foreground font-medium text-xs w-12">تا</th>
                            </tr>
                          </thead>
                          <tbody>
                            {req.rightCrewTable.map(
                              (row: { title: string; fullName: string; timeFrom: string; timeTo: string }, i: number) => (
                                <tr key={i} className="border-b border-border/30">
                                  <td className="p-2 text-foreground text-xs">{row.title}</td>
                                  <td className="p-2 text-foreground text-xs">{row.fullName || "-"}</td>
                                  <td className="p-2 text-center text-foreground text-xs">{row.timeFrom || "-"}</td>
                                  <td className="p-2 text-center text-foreground text-xs">{row.timeTo || "-"}</td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="border-t border-border/50 pt-4 space-y-1">
                <InfoRow label="گزارش نهایی" value={req.finalReport} />
                <InfoRow label="تجهیزات درخواستی" value={req.requestedEquipment} />
                <InfoRow label="هماهنگی سیما" value={req.broadcastCoordination} />
                <InfoRow label="نظریه مدیر فنی" value={req.techSupportManagerNote} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Action Buttons */}
      {(canTechApprove || canWarehouseApprove || canSecurityApprove) && (
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:justify-between sm:items-center">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {canTechApprove && "تایید توسط مدیر پشتیبانی فنی"}
                {canWarehouseApprove && "تایید توسط انبار فنی"}
                {canSecurityApprove && "تایید نهایی توسط حراست"}
              </p>
              <p className="text-xs text-muted-foreground">
                {canTechApprove && "آیا این درخواست را تایید می‌کنید؟"}
                {canWarehouseApprove && "آیا تجهیزات مورد نیاز موجود است؟"}
                {canSecurityApprove && "آیا حراست فیزیکی تایید می‌کند؟"}
              </p>
            </div>
            <div className="flex gap-2">
              {canReject && (
                <Button
                  variant="destructive"
                  onClick={() => handleStatusChange("REJECTED")}
                  className="gap-2 bg-destructive text-white"
                  size="sm"
                >
                  <XCircle className="size-4" />
                  رد درخواست
                </Button>
              )}
              {canTechApprove && (
                <Button
                  onClick={() => handleStatusChange("TECH_MANAGER_APPROVED")}
                  className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                  size="sm"
                >
                  <CheckCircle2 className="size-4" />
                  تایید مدیر فنی
                </Button>
              )}
              {canWarehouseApprove && (
                <Button
                  onClick={() => handleStatusChange("WAREHOUSE_APPROVED")}
                  className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                  size="sm"
                >
                  <CheckCircle2 className="size-4" />
                  تایید انبار فنی
                </Button>
              )}
              {canSecurityApprove && (
                <Button
                  onClick={() => handleStatusChange("COMPLETED")}
                  className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                  size="sm"
                >
                  <CheckCircle2 className="size-4" />
                  تایید حراست و تکمیل
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
