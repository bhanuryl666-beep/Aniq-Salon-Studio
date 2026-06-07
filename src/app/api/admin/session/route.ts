import { NextResponse } from "next/server";
import { isAdminSignedIn, signInAdmin, signOutAdmin } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({ signedIn: await isAdminSignedIn() });
}

export async function POST(request: Request) {
  const body = await request.json();
  const signedIn = await signInAdmin(String(body.password ?? ""));

  if (!signedIn) {
    return NextResponse.json({ error: "Invalid admin password." }, { status: 401 });
  }

  return NextResponse.json({ signedIn: true });
}

export async function DELETE() {
  await signOutAdmin();
  return NextResponse.json({ signedIn: false });
}
