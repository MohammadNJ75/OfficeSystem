import { NextResponse } from "next/server"
import { getWarehouseKeepers, assignWarehouseToKeeper } from "@/lib/store"

export async function GET() {
  const keepers = getWarehouseKeepers()
  return NextResponse.json({ keepers })
}

export async function PATCH(req: Request) {
  const { userId, warehouseId } = await req.json()
  const success = assignWarehouseToKeeper(userId, warehouseId)
  if (!success) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}
