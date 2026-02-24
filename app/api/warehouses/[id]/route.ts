import { NextResponse } from "next/server"
import { updateWarehouse, deleteWarehouse, getWarehouseById, getProductsByWarehouse } from "@/lib/store"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const warehouse = getWarehouseById(id)
  if (!warehouse) return NextResponse.json({ error: "not found" }, { status: 404 })
  const products = getProductsByWarehouse(id)
  return NextResponse.json({ ...warehouse, products })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const updated = updateWarehouse(id, body)
  if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const success = deleteWarehouse(id)
  if (!success) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}
