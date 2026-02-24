"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FileText,
  Radio,
  Tv,
  Menu,
  X,
  LogOut,
  Warehouse,
  Package,
  Users,
  Shield,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { Badge } from "@/components/ui/badge"
import type { UserRole } from "@/lib/store"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: UserRole[] // which roles can see this item
}

const navItems: NavItem[] = [
  {
    label: "داشبورد",
    href: "/",
    icon: LayoutDashboard,
    roles: ["ADMIN", "PRODUCTION_MANAGER", "SIMA_COORDINATOR", "TECH_MANAGER", "WAREHOUSE_KEEPER", "SECURITY"],
  },
  {
    label: "لیست درخواست‌ها",
    href: "/requests",
    icon: FileText,
    roles: ["ADMIN", "PRODUCTION_MANAGER", "SIMA_COORDINATOR", "TECH_MANAGER", "SECURITY"],
  },
  {
    label: "آفیش ویدنو پرتال",
    href: "/requests/new/video-portal",
    icon: Radio,
    roles: ["ADMIN", "PRODUCTION_MANAGER", "SIMA_COORDINATOR"],
  },
  {
    label: "آفیش استودیو تلویزیونی",
    href: "/requests/new/tv-studio",
    icon: Tv,
    roles: ["ADMIN", "PRODUCTION_MANAGER", "SIMA_COORDINATOR"],
  },
  {
    label: "مدیریت انبارها",
    href: "/warehouses",
    icon: Warehouse,
    roles: ["ADMIN", "TECH_MANAGER"],
  },
  {
    label: "انبارداران",
    href: "/warehouse-keepers",
    icon: Users,
    roles: ["ADMIN", "TECH_MANAGER"],
  },
  {
    label: "انبار من",
    href: "/my-warehouse",
    icon: Package,
    roles: ["WAREHOUSE_KEEPER"],
  },
  {
    label: "تایید حراست",
    href: "/security-approval",
    icon: Shield,
    roles: ["ADMIN", "SECURITY"],
  },
]

const roleLabels: Record<UserRole, string> = {
  ADMIN: "ادمین",
  PRODUCTION_MANAGER: "مدیر تولید",
  SIMA_COORDINATOR: "هماهنگی سیما",
  TECH_MANAGER: "مدیر فنی",
  WAREHOUSE_KEEPER: "انباردار",
  SECURITY: "حراست",
}

const roleColors: Record<UserRole, string> = {
  ADMIN: "bg-amber-500/20 text-amber-400",
  PRODUCTION_MANAGER: "bg-sky-500/20 text-sky-400",
  SIMA_COORDINATOR: "bg-emerald-500/20 text-emerald-400",
  TECH_MANAGER: "bg-primary/20 text-primary",
  WAREHOUSE_KEEPER: "bg-violet-500/20 text-violet-400",
  SECURITY: "bg-rose-500/20 text-rose-400",
}

export function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()

  const filteredNav = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  )

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 right-4 z-50 md:hidden text-foreground"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 right-0 z-40 flex h-screen w-64 flex-col border-l border-sidebar-border bg-sidebar transition-transform duration-300 md:translate-x-0",
          mobileOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo area */}
        <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Tv className="size-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-sidebar-foreground truncate">
              سامانه آفیش
            </h1>
            <p className="text-[10px] text-muted-foreground">مدیریت تجهیزات فنی</p>
          </div>
        </div>

        {/* User info */}
        {user && (
          <div className="border-b border-sidebar-border px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-secondary">
                <User className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-sidebar-foreground truncate">
                  {user.fullName}
                </p>
                <Badge className={`${roleColors[user.role]} border-0 text-[9px] mt-0.5 px-1.5 py-0`}>
                  {roleLabels[user.role]}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {filteredNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Logout button */}
        <div className="border-t border-sidebar-border px-3 py-3">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4 shrink-0" />
            خروج از سامانه
          </button>
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            نسخه شبکه داخلی
          </p>
        </div>
      </aside>
    </>
  )
}
