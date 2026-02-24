import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET() {
  const cookieStore = await cookies()
  const session = cookieStore.get("session")
  if (!session) {
    return NextResponse.json({ user: null })
  }
  try {
    const decoded = JSON.parse(Buffer.from(session.value, "base64").toString("utf-8"))
    return NextResponse.json({ user: decoded })
  } catch {
    return NextResponse.json({ user: null })
  }
}
