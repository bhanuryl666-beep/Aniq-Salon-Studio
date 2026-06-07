import { NextResponse } from "next/server";
import { isAdminSignedIn } from "@/lib/auth";
import {
  adminSalonData,
  completeCurrentService,
  joinQueue,
  moveToNextToken,
  readSalonData,
  removeQueueEntry,
  resetQueue,
  serveNextWaitingCustomer,
  skipQueueEntry,
} from "@/lib/salon-data";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function GET() {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await readSalonData();
  return NextResponse.json(adminSalonData(data));
}

export async function POST(request: Request) {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const action = body.action;

  if (action === "next") {
    const data = await moveToNextToken();
    const notification = await notifyNowServing(data);
    return NextResponse.json({ ...adminSalonData(data), notification });
  }

  if (action === "serve-next") {
    const data = await serveNextWaitingCustomer();
    const notification = await notifyNowServing(data);
    return NextResponse.json({ ...adminSalonData(data), notification });
  }

  if (action === "complete") {
    const data = await completeCurrentService();
    return NextResponse.json(adminSalonData(data));
  }

  if (action === "skip") {
    const data = await skipQueueEntry(normalize(body.id));
    return NextResponse.json(adminSalonData(data));
  }

  if (action === "remove") {
    const data = await removeQueueEntry(normalize(body.id));
    return NextResponse.json(adminSalonData(data));
  }

  if (action === "reset") {
    const data = await resetQueue();
    return NextResponse.json(adminSalonData(data));
  }

  if (action === "walk-in") {
    await joinQueue({
      name: normalize(body.name) || "Walk-in guest",
      phone: normalize(body.phone) || "Not provided",
      service: normalize(body.service) || "Salon service",
    });
    const data = await readSalonData();
    return NextResponse.json(adminSalonData(data));
  }

  return NextResponse.json({ error: "Unsupported queue action." }, { status: 400 });
}

function normalize(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function notifyNowServing(data: Awaited<ReturnType<typeof readSalonData>>) {
  const serving = data.queue.find(
    (entry) => entry.token === data.currentToken && entry.status === "serving",
  );

  if (!serving) {
    return Promise.resolve({ sent: false as const, reason: "not_configured" as const });
  }

  return sendWhatsAppText(
    serving.phone,
    [
      `Aniq Salon & Tattoos Dachepalli`,
      `Hi ${serving.name}, your turn is now.`,
      `Token: #${serving.token}`,
      `Service: ${serving.service}`,
      `Please arrive at the chair now.`,
      `Address: ${data.settings.address}`,
      `Map: ${data.settings.mapUrl}`,
    ].join("\n"),
  );
}
