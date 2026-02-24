"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"
import { Send, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"

const defaultLeftCrew = [
  "کارگردان",
  "دستیار تهیه",
  "صدابردار",
  "مجری",
  "دکوراتور",
  "نورپرداز",
  "تصویربردار ۱",
  "تصویربردار ۲",
  "تصویربردار ۳",
  "منشی صحنه",
  "پیامک",
  "نصب و برچیدن دکور",
  "استفاده از سیستم نوری استودیو",
  "استفاده از فضای استودیو",
  "زنده / ضبطی",
]

const defaultRightCrew = [
  "مسئول استودیو",
  "مسئول نودال",
  "مسئول ضبط",
  "دستیاران فنی ۱",
  "دستیاران فنی ۲",
  "دستیاران فنی ۳",
]

interface CrewRow {
  title: string
  fullName: string
  lastName: string
  timeFrom: string
  timeTo: string
}

export default function TVStudioFormPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    programName: "",
    producer: "",
    requestDate: "",
    issueDate: "",
    executionDate: "",
    broadcastType: "PRODUCTION" as "PRODUCTION" | "BROADCAST",
    routineType: "ROUTINE" as "ROUTINE" | "NON_ROUTINE",
    recordingType: "RECORDED" as "LIVE" | "RECORDED",
    directConnectionWith: "",
    finalReport: "",
    requestedEquipment: "",
    broadcastCoordination: "",
    techSupportManagerNote: "",
  })

  const [leftCrew, setLeftCrew] = useState<CrewRow[]>(
    defaultLeftCrew.map((title) => ({
      title,
      fullName: "",
      lastName: "",
      timeFrom: "",
      timeTo: "",
    }))
  )

  const [rightCrew, setRightCrew] = useState<CrewRow[]>(
    defaultRightCrew.map((title) => ({
      title,
      fullName: "",
      lastName: "",
      timeFrom: "",
      timeTo: "",
    }))
  )

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const updateLeftCrew = (index: number, field: keyof CrewRow, value: string) => {
    setLeftCrew((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  const updateRightCrew = (index: number, field: keyof CrewRow, value: string) => {
    setRightCrew((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  const handleSubmit = async () => {
    if (!form.programName.trim()) {
      toast.error("نام برنامه الزامی است")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "TV_STUDIO",
          createdBy: user?.id || "",
          ...form,
          crewTable: leftCrew,
          rightCrewTable: rightCrew,
        }),
      })
      if (res.ok) {
        toast.success("آفیش با موفقیت ثبت شد")
        router.push("/requests")
      }
    } catch {
      toast.error("خطا در ثبت درخواست")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/requests">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <ArrowRight className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            آفیش استودیو تلویزیونی
          </h1>
          <p className="text-xs text-muted-foreground">
            ثبت درخواست جدید آفیش استودیو تلویزیونی
          </p>
        </div>
      </div>

      <Card className="border-border/50 bg-card/80 backdrop-blur overflow-hidden">
        {/* بسمه تعالی header */}
        <div className="bg-primary/5 border-b border-border/50 py-4 text-center">
          <p className="text-sm font-semibold text-primary">بسمه تعالی</p>
          <h2 className="text-lg font-bold text-foreground mt-1">
            آفیش استودیو تلویزیونی
          </h2>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Type Selections */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="space-y-3">
              <Label className="text-foreground font-semibold">نوع</Label>
              <RadioGroup
                value={form.broadcastType}
                onValueChange={(v) => updateField("broadcastType", v)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="PRODUCTION" id="production" />
                  <Label htmlFor="production" className="text-foreground text-sm">تولید</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="BROADCAST" id="broadcast" />
                  <Label htmlFor="broadcast" className="text-foreground text-sm">پخش</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-semibold">وضعیت</Label>
              <RadioGroup
                value={form.routineType}
                onValueChange={(v) => updateField("routineType", v)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="ROUTINE" id="routine" />
                  <Label htmlFor="routine" className="text-foreground text-sm">روتین</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="NON_ROUTINE" id="nonroutine" />
                  <Label htmlFor="nonroutine" className="text-foreground text-sm">غیرروتین</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-semibold">نحوه ضبط</Label>
              <RadioGroup
                value={form.recordingType}
                onValueChange={(v) => updateField("recordingType", v)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="LIVE" id="live" />
                  <Label htmlFor="live" className="text-foreground text-sm">زنده</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="RECORDED" id="recorded" />
                  <Label htmlFor="recorded" className="text-foreground text-sm">ضبط</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          {/* Connection with */}
          <div className="space-y-2">
            <Label className="text-foreground">ارتباط مستقیم با</Label>
            <Input
              value={form.directConnectionWith}
              onChange={(e) => updateField("directConnectionWith", e.target.value)}
              placeholder="ارتباط مستقیم با..."
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Program Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-foreground">نام برنامه *</Label>
              <Input
                value={form.programName}
                onChange={(e) => updateField("programName", e.target.value)}
                placeholder="نام برنامه را وارد کنید"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">تهیه کننده</Label>
              <Input
                value={form.producer}
                onChange={(e) => updateField("producer", e.target.value)}
                placeholder="نام تهیه کننده"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-foreground">تاریخ درخواست</Label>
              <Input
                value={form.requestDate}
                onChange={(e) => updateField("requestDate", e.target.value)}
                placeholder="مثلا: ۱۴۰۴/۱۲/۰۳"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">تاریخ صدور</Label>
              <Input
                value={form.issueDate}
                onChange={(e) => updateField("issueDate", e.target.value)}
                placeholder="مثلا: ۱۴۰۴/۱۲/۰۳"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">تاریخ اجرا</Label>
              <Input
                value={form.executionDate}
                onChange={(e) => updateField("executionDate", e.target.value)}
                placeholder="مثلا: ۱۴۰۴/۱۲/۰۳"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Crew Tables */}
          <div className="border-t border-border/50 pt-6">
            <h3 className="text-sm font-semibold text-primary mb-4">جدول عوامل</h3>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {/* Left Crew Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border/50 bg-secondary/30">
                      <th className="p-2 text-right text-foreground font-medium">عنوان</th>
                      <th className="p-2 text-right text-foreground font-medium">نام و نام خانوادگی</th>
                      <th className="p-2 text-center text-foreground font-medium w-16">از</th>
                      <th className="p-2 text-center text-foreground font-medium w-16">تا</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leftCrew.map((row, i) => (
                      <tr key={i} className="border-b border-border/30">
                        <td className="p-2 text-foreground text-xs whitespace-nowrap">
                          {row.title}
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.fullName}
                            onChange={(e) => updateLeftCrew(i, "fullName", e.target.value)}
                            className="h-8 bg-secondary/30 border-border/30 text-foreground text-xs"
                          />
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.timeFrom}
                            onChange={(e) => updateLeftCrew(i, "timeFrom", e.target.value)}
                            className="h-8 w-14 bg-secondary/30 border-border/30 text-foreground text-xs text-center"
                          />
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.timeTo}
                            onChange={(e) => updateLeftCrew(i, "timeTo", e.target.value)}
                            className="h-8 w-14 bg-secondary/30 border-border/30 text-foreground text-xs text-center"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Right Crew Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border/50 bg-secondary/30">
                      <th className="p-2 text-right text-foreground font-medium">عنوان</th>
                      <th className="p-2 text-right text-foreground font-medium">نام و نام خانوادگی</th>
                      <th className="p-2 text-center text-foreground font-medium w-16">از</th>
                      <th className="p-2 text-center text-foreground font-medium w-16">تا</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rightCrew.map((row, i) => (
                      <tr key={i} className="border-b border-border/30">
                        <td className="p-2 text-foreground text-xs whitespace-nowrap">
                          {row.title}
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.fullName}
                            onChange={(e) => updateRightCrew(i, "fullName", e.target.value)}
                            className="h-8 bg-secondary/30 border-border/30 text-foreground text-xs"
                          />
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.timeFrom}
                            onChange={(e) => updateRightCrew(i, "timeFrom", e.target.value)}
                            className="h-8 w-14 bg-secondary/30 border-border/30 text-foreground text-xs text-center"
                          />
                        </td>
                        <td className="p-1">
                          <Input
                            value={row.timeTo}
                            onChange={(e) => updateRightCrew(i, "timeTo", e.target.value)}
                            className="h-8 w-14 bg-secondary/30 border-border/30 text-foreground text-xs text-center"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Final Report */}
                <div className="mt-4 space-y-2">
                  <Label className="text-foreground text-xs font-semibold">
                    گزارش نهایی وضعیت اجرایی و نحوه ضبط
                  </Label>
                  <Textarea
                    value={form.finalReport}
                    onChange={(e) => updateField("finalReport", e.target.value)}
                    rows={2}
                    className="bg-secondary/30 border-border/30 text-foreground text-xs placeholder:text-muted-foreground"
                    placeholder="گزارش نهایی..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom section - Equipment & Signatures */}
          <div className="border-t border-border/50 pt-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">تجهیزات درخواستی</Label>
              <Textarea
                value={form.requestedEquipment}
                onChange={(e) => updateField("requestedEquipment", e.target.value)}
                placeholder="لیست تجهیزات درخواستی"
                rows={2}
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-foreground">هماهنگی سیما</Label>
                <Input
                  value={form.broadcastCoordination}
                  onChange={(e) => updateField("broadcastCoordination", e.target.value)}
                  placeholder="نام مسئول هماهنگی سیما"
                  className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">نظریه مدیر پشتیبانی و فنی مرکز</Label>
                <Input
                  value={form.techSupportManagerNote}
                  onChange={(e) => updateField("techSupportManagerNote", e.target.value)}
                  placeholder="نظریه مدیر پشتیبانی"
                  className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 border-t border-border/50 pt-6 sm:flex-row sm:justify-end">
            <Button
              onClick={() => handleSubmit()}
              disabled={loading}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Send className="size-4" />
              ثبت و ارسال آفیش
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
