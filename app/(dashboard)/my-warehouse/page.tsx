"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  ArrowRightLeft,
  Warehouse as WarehouseIcon,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function MyWarehousePage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  // دریافت اطلاعات انبار اختصاص یافته به کاربر
  const { data, error, isLoading, mutate } = useSWR(
    user?.assignedWarehouseId
      ? `/api/warehouses/${user.assignedWarehouseId}`
      : null,
    fetcher,
  );

  if (!user || user.role !== "WAREHOUSE_KEEPER") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertCircle className="size-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold">عدم دسترسی</h2>
        <p className="text-muted-foreground">شما به این بخش دسترسی ندارید.</p>
      </div>
    );
  }

  if (isLoading)
    return <div className="animate-pulse">در حال دریافت اطلاعات انبار...</div>;
  if (!data) return <div>انبار برای شما تعریف نشده است.</div>;

  const filteredProducts = data.products?.filter((p: any) =>
    p.name.includes(searchTerm),
  );

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <WarehouseIcon className="text-primary" />
            {data.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            مکان: {data.location} | مدیریت پنل تجهیزات فنی
          </p>
        </div>
        <Button className="gap-2 bg-success hover:bg-success/90 text-success-foreground">
          <Plus className="size-4" />
          افزودن کالای جدید
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="text-primary size-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">تعداد کل اقلام</p>
              <p className="text-2xl font-bold">{data.products?.length || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products Table Area */}
      <Card className="border-border/50 bg-card/80 backdrop-blur">
        <CardHeader className="border-b border-border/50">
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <CardTitle className="text-lg">لیست موجودی تجهیزات</CardTitle>
            <div className="relative w-full md:w-72">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="جستجوی کالا..."
                className="pr-10 bg-secondary/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-secondary/40 text-sm text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">نام دستگاه/تجهیزات</th>
                  <th className="p-4 font-medium">موجودی</th>
                  <th className="p-4 font-medium">واحد</th>
                  <th className="p-4 font-medium text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filteredProducts?.map((product: any) => (
                  <tr
                    key={product.id}
                    className="hover:bg-secondary/20 transition-colors"
                  >
                    <td className="p-4 font-medium">{product.name}</td>
                    <td className="p-4 text-primary font-bold">
                      {product.quantity}
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {product.unit}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-primary hover:bg-primary/10"
                        >
                          <Edit2 className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
