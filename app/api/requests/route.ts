import { NextResponse } from "next/server"
import { getAllRequests, addRequest, getStats, generateId, type AnyRequest } from "@/lib/store"

export async function GET() {
  const requests = getAllRequests()
  const stats = getStats()
  return NextResponse.json({ requests, stats })
}

export async function POST(req: Request) {
  const body = await req.json()
  const id = generateId()
  const request: AnyRequest = {
    ...body,
    id,
    status: "NEW",
    createdAt: new Date().toLocaleDateString("fa-IR"),
  }
  addRequest(request)
  return NextResponse.json(request, { status: 201 })
}
