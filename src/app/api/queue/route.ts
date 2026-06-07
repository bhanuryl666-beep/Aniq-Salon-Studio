import { NextResponse } from "next/server";
import {
  publicSalonData,
  joinQueue,
  queuePositionFor,
  readSalonData,
} from "@/lib/salon-data";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function GET() {
  const data = await readSalonData();
  return NextResponse.json(publicSalonData(data));
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = normalize(body.name) || "Walk-in guest";
  const phone = normalize(body.phone);
  const service = normalize(body.service) || "Salon service";

  if (!phone) {
    return NextResponse.json(
      { error: "Phone number is required to join the queue." },
      { status: 400 },
    );
  }

  const entry = await joinQueue({ name, phone, service });
  const data = await readSalonData();
  const position = queuePositionFor(data, entry);
  const notification = await sendWhatsAppText(
    entry.phone,
    [
      `Aniq Salon & Tattoos Dachepalli`,
      `Hi ${entry.name}, you joined the live queue.`,
      `Token: #${entry.token}`,
      `Service: ${entry.service}`,
      `Customers ahead: ${position.customersAhead}`,
      `Estimated wait: ${position.estimatedWait} minutes`,
      `Address: ${data.settings.address}`,
      `Map: ${data.settings.mapUrl}`,
    ].join("\n"),
  );

  return NextResponse.json({
    entry,
    salon: publicSalonData(data),
    position,
    notification,
  });
}

function normalize(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
