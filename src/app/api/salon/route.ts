import { NextResponse } from "next/server";
import { publicSalonData, readSalonData } from "@/lib/salon-data";

export async function GET() {
  const data = await readSalonData();
  return NextResponse.json(publicSalonData(data));
}
