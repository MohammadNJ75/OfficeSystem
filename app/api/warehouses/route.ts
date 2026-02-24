import { NextResponse } from "next/server"
import { getAllWarehouses, addWarehouse, getProductsByWarehouse, getWarehouseKeepers } from "@/lib/store"

export async function GET() {
  const warehouses = getAllWarehouses()
  const keepers = getWarehouseKeepers()
  const warehousesWithProducts = warehouses.map((w) => ({
    ...w,
    products: getProductsByWarehouse(w.id),
    keeper: keepers.find((k) => k.assignedWarehouseId === w.id),
  }))
  return NextResponse.json({ warehouses: warehousesWithProducts, keepers })
}

export async function POST(req: Request) {
  const { name, location } = await req.json()
  if (!name) return NextResponse.json({ error: "نام انبار الزامی است" }, { status: 400 })
  const warehouse = addWarehouse(name, location || "")
  return NextResponse.json(warehouse, { status: 201 })
}
