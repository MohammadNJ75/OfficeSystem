import { NextResponse } from "next/server"
import { getRequestById, updateRequest, deleteRequest } from "@/lib/store"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = getRequestById(id)
  if (!request) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json(request)
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const updated = updateRequest(id, body)
  if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const success = deleteRequest(id)
  if (!success) return NextResponse.json({ error: "not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}
