import { NextResponse } from "next/server";
import { authenticateUser } from "@/lib/store";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  const { username, password } = await req.json();
  const user = authenticateUser(username, password);
  if (!user) {
    return NextResponse.json(
      { error: "نام کاربری یا رمز عبور اشتباه است" },
      { status: 401 },
    );
  }

  // Set session cookie (simple token-based for local network)
  const sessionData = JSON.stringify({
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    assignedWarehouseId: user.assignedWarehouseId,
  });
  const cookieStore = await cookies();
  cookieStore.set("session", Buffer.from(sessionData).toString("base64"), {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return NextResponse.json({
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  });
}
