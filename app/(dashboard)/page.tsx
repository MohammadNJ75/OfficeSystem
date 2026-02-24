"use client";

import useSWR from "swr";
import {
  FileText,
  FilePlus,
  CheckCircle2,
  Tv,
  Radio,
  Shield,
  Warehouse,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import {
  statusLabels,
  statusColors,
  canCreateRequest,
  canViewRequests,
} from "@/lib/store";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className="flex size-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-6" style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useSWR("/api/requests", fetcher);

  if (isLoading || !data || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  const { stats, requests } = data;
  const showCreateButtons = canCreateRequest(user.role);
  const showRequests = canViewRequests(user.role);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            خوش آمدید، {user.fullName}
          </h1>
          <p className="text-sm text-muted-foreground">
            خلاصه وضعیت سامانه آفیش تجهیزات فنی
          </p>
        </div>
        {showCreateButtons && (
          <div className="flex gap-2">
            <Link href="/requests/new/video-portal">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <Radio className="size-4" />
                آفیش ویدنو پرتال
              </Button>
            </Link>
            <Link href="/requests/new/tv-studio">
              <Button variant="secondary" className="gap-2">
                <Tv className="size-4" />
                آفیش استودیو
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="کل درخواست‌ها"
          value={stats.total}
          icon={FileText}
          color="#38bdf8"
        />
        <StatCard
          label="جدید"
          value={stats.newCount}
          icon={FilePlus}
          color="#f59e0b"
        />
        <StatCard
          label="تایید مدیر فنی"
          value={stats.techApproved}
          icon={CheckCircle2}
          color="#0ea5e9"
        />
        <StatCard
          label="تکمیل شده"
          value={stats.completed}
          icon={Shield}
          color="#10b981"
        />
      </div>

      {/* Type Distribution */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex size-12 items-center justify-center rounded-xl bg-sky-500/10">
              <Radio className="size-6 text-sky-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {stats.videoPortal}
              </p>
              <p className="text-xs text-muted-foreground">آفیش ویدنو پرتال</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/10">
              <Tv className="size-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {stats.tvStudio}
              </p>
              <p className="text-xs text-muted-foreground">
                آفیش استودیو تلویزیونی
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warehouse Keeper - show quick link */}
      {user.role === "WAREHOUSE_KEEPER" && (
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="flex items-center justify-between p-5">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                <Warehouse className="size-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">مدیریت انبار</p>
                <p className="text-xs text-muted-foreground">
                  مشاهده و مدیریت محصولات انبار خود
                </p>
              </div>
            </div>
            <Link href="/my-warehouse">
              <Button variant="secondary" size="sm">
                مشاهده انبار
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Recent Requests */}
      {showRequests && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              آخرین درخواست‌ها
            </h2>
            <Link href="/requests">
              <Button variant="ghost" size="sm" className="text-primary">
                مشاهده همه
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {requests
              .slice(0, 5)
              .map(
                (req: {
                  id: string;
                  programName: string;
                  type: string;
                  status: string;
                  createdAt: string;
                }) => (
                  <Link key={req.id} href={`/requests/${req.id}`}>
                    <Card className="border-border/50 bg-card/60 backdrop-blur transition-colors hover:bg-card/80 cursor-pointer">
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          {req.type === "VIDEO_PORTAL" ? (
                            <Radio className="size-4 text-sky-400" />
                          ) : (
                            <Tv className="size-4 text-emerald-400" />
                          )}
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {req.programName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {req.type === "VIDEO_PORTAL"
                                ? "آفیش ویدنو پرتال"
                                : "آفیش استودیو تلویزیونی"}{" "}
                              - {req.createdAt}
                            </p>
                          </div>
                        </div>
                        <Badge
                          className={`${statusColors[req.status as keyof typeof statusColors]} border-0 text-xs`}
                        >
                          {
                            statusLabels[
                              req.status as keyof typeof statusLabels
                            ]
                          }
                        </Badge>
                      </CardContent>
                    </Card>
                  </Link>
                ),
              )}
          </div>
        </div>
      )}
    </div>
  );
}
