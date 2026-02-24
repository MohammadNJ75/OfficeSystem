import { NextResponse } from "next/server"
import { addProduct, updateProduct, deleteProduct, getAllProducts } from "@/lib/store"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const warehouseId = searchParams.get("warehouseId")
  let products = getAllProducts()
  if (warehouseId) {
    products = products.filter((p) => p.warehouseId === warehouseId)
  }
  return NextResponse.json({ products })
}

export async function POST(req: Request) {
  const body = await req.json()
  if (!body.name) return NextResponse.json({ error: "نام محصول الزامی است" }, { status: 400 })
  const product = addProduct(body)
  return NextResponse.json(product, { status: 201 })
}

export async function PATCH(req: Request) {
  const body = await req.json()
  const { id, ...updates } = body
  const updated = updateProduct(id, updates)
  if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 })
  const success = deleteProduct(id)
  if (!success) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}
