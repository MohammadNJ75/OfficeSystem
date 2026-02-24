"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Send, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"

export default function VideoPortalFormPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    programName: "",
    time: "",
    day: "",
    address: "",
    producer: "",
    director: "",
    productionAssistant: "",
    cameraman: "",
    soundEngineer: "",
    portalTechAssistant: "",
    transportation: "",
    requiredEquipment: "",
    coordinationManager: "",
    techUnitManager: "",
  })

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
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
          type: "VIDEO_PORTAL",
          createdBy: user?.id || "",
          ...form,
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
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/requests">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <ArrowRight className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            آفیش ویدنو پرتال
          </h1>
          <p className="text-xs text-muted-foreground">
            ثبت درخواست جدید آفیش ویدنو پرتال
          </p>
        </div>
      </div>

      {/* Form Card - styled like the paper form */}
      <Card className="border-border/50 bg-card/80 backdrop-blur overflow-hidden">
        {/* بسمه تعالی header */}
        <div className="bg-primary/5 border-b border-border/50 py-4 text-center">
          <p className="text-sm font-semibold text-primary">بسمه تعالی</p>
          <h2 className="text-lg font-bold text-foreground mt-1">
            آفیش ویدنو پرتال
          </h2>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Row 1: Program info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              <Label className="text-foreground">ساعت</Label>
              <Input
                value={form.time}
                onChange={(e) => updateField("time", e.target.value)}
                placeholder="مثلا: ۸ تا ۱۴"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">روز</Label>
              <Input
                value={form.day}
                onChange={(e) => updateField("day", e.target.value)}
                placeholder="مثلا: شنبه"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Row 2: Address */}
          <div className="space-y-2">
            <Label className="text-foreground">نشانی</Label>
            <Input
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="نشانی محل فیلمبرداری"
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Row 3: Producer & Director */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-foreground">تهیه کننده</Label>
              <Input
                value={form.producer}
                onChange={(e) => updateField("producer", e.target.value)}
                placeholder="نام تهیه کننده"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">کارگردان</Label>
              <Input
                value={form.director}
                onChange={(e) => updateField("director", e.target.value)}
                placeholder="نام کارگردان"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Row 4: Production Assistant */}
          <div className="space-y-2">
            <Label className="text-foreground">دستیار تهیه</Label>
            <Input
              value={form.productionAssistant}
              onChange={(e) => updateField("productionAssistant", e.target.value)}
              placeholder="نام دستیار تهیه"
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Row 5: Camera & Sound */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-foreground">تصویربردار</Label>
              <Input
                value={form.cameraman}
                onChange={(e) => updateField("cameraman", e.target.value)}
                placeholder="نام تصویربردار"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">صدابردار</Label>
              <Input
                value={form.soundEngineer}
                onChange={(e) => updateField("soundEngineer", e.target.value)}
                placeholder="نام صدابردار"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">دستیار فنی پرتال</Label>
              <Input
                value={form.portalTechAssistant}
                onChange={(e) => updateField("portalTechAssistant", e.target.value)}
                placeholder="نام دستیار فنی پرتال"
                className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Row 6: Transportation */}
          <div className="space-y-2">
            <Label className="text-foreground">ترابری</Label>
            <Input
              value={form.transportation}
              onChange={(e) => updateField("transportation", e.target.value)}
              placeholder="نوع ترابری (مثلا: سواری)"
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Row 7: Required Equipment */}
          <div className="space-y-2">
            <Label className="text-foreground">وسایل مورد نیاز</Label>
            <Textarea
              value={form.requiredEquipment}
              onChange={(e) => updateField("requiredEquipment", e.target.value)}
              placeholder="لیست وسایل مورد نیاز - مثلا: دوربین ۳ عدد - میکروفن ۴ عدد - نور LED ۵ کیلو"
              rows={3}
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Signatures section */}
          <div className="border-t border-border/50 pt-6">
            <h3 className="text-sm font-semibold text-muted-foreground mb-4">
              تاییدیه‌ها
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-foreground">مسئول هماهنگی</Label>
                <Input
                  value={form.coordinationManager}
                  onChange={(e) => updateField("coordinationManager", e.target.value)}
                  placeholder="نام مسئول هماهنگی"
                  className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">مسئول واحد فنی</Label>
                <Input
                  value={form.techUnitManager}
                  onChange={(e) => updateField("techUnitManager", e.target.value)}
                  placeholder="نام مسئول واحد فنی"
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
