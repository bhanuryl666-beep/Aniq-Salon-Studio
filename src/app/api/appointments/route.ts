import { NextResponse } from "next/server";
import { isAdminSignedIn } from "@/lib/auth";
import {
  createAppointment,
  publicSalonData,
  readSalonData,
  writeSalonData,
  adminSalonData,
  type AppointmentStatus,
} from "@/lib/salon-data";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function GET() {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await readSalonData();
  return NextResponse.json({ appointments: data.appointments });
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = normalize(body.name);
  const phone = normalize(body.phone);
  const service = normalize(body.service);
  const preferredDate = normalize(body.preferredDate);
  const preferredTimeSlot = normalize(body.preferredTimeSlot);
  const preferredProfessional = normalize(body.preferredProfessional);
  const notifyOnWhatsApp = body.notifyOnWhatsApp !== "off" && body.notifyOnWhatsApp !== false;
  const waitlist = body.waitlist === "on" || body.waitlist === true;
  const notes = normalize(body.notes);

  if (!name || !phone || !service) {
    return NextResponse.json(
      { error: "Name, phone and service are required." },
      { status: 400 },
    );
  }

  const appointment = await createAppointment({
    name,
    phone,
    service,
    preferredDate,
    preferredTimeSlot,
    preferredProfessional,
    notifyOnWhatsApp,
    waitlist,
    notes,
  });

  const data = await readSalonData();
  const notification = notifyOnWhatsApp
    ? await sendWhatsAppText(
        appointment.phone,
        [
          `Aniq Salon & Tattoos Dachepalli`,
          `Hi ${appointment.name}, your appointment request is saved.`,
          `Service: ${appointment.service}`,
          `Time slot: ${appointment.preferredTimeSlot || "Not selected"}`,
          `Professional: ${appointment.preferredProfessional || "Any Available"}`,
          `Address: ${data.settings.address}`,
          `Map: ${data.settings.mapUrl}`,
          `We will confirm your slot soon.`,
        ].join("\n"),
      )
    : { sent: false as const, reason: "not_configured" as const };

  return NextResponse.json({
    appointment,
    salon: publicSalonData(data),
    notification,
  });
}

export async function PATCH(request: Request) {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const data = await readSalonData();
  const appointment = data.appointments.find((item) => item.id === body.id);

  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  if (!isAppointmentStatus(body.status)) {
    return NextResponse.json({ error: "Invalid appointment status." }, { status: 400 });
  }

  appointment.status = body.status;
  await writeSalonData(data);
  const notification = await notifyAppointmentStatus(appointment, data.settings);

  return NextResponse.json({
    appointment,
    salon: adminSalonData(data),
    notification,
  });
}

function normalize(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isAppointmentStatus(value: unknown): value is AppointmentStatus {
  return (
    value === "pending" ||
    value === "confirmed" ||
    value === "completed" ||
    value === "cancelled"
  );
}

function notifyAppointmentStatus(
  appointment: Awaited<ReturnType<typeof createAppointment>>,
  settings: { address: string; mapUrl: string },
) {
  if (appointment.status === "confirmed") {
    return sendWhatsAppText(
      appointment.phone,
      [
        `Aniq Salon & Tattoos Dachepalli`,
        `Hi ${appointment.name}, your appointment is confirmed.`,
        `Service: ${appointment.service}`,
        `Time slot: ${appointment.preferredTimeSlot || "Not selected"}`,
        `Professional: ${appointment.preferredProfessional || "Any Available"}`,
        `Address: ${settings.address}`,
        `Map: ${settings.mapUrl}`,
      ].join("\n"),
    );
  }

  if (appointment.status === "cancelled") {
    return sendWhatsAppText(
      appointment.phone,
      [
        `Aniq Salon & Tattoos Dachepalli`,
        `Hi ${appointment.name}, your appointment request has been cancelled.`,
        `Please contact us on WhatsApp if you want to book another slot.`,
      ].join("\n"),
    );
  }

  if (appointment.status === "completed") {
    return sendWhatsAppText(
      appointment.phone,
      [
        `Aniq Salon & Tattoos Dachepalli`,
        `Hi ${appointment.name}, thank you for visiting us.`,
        `We hope to see you again.`,
      ].join("\n"),
    );
  }

  return Promise.resolve({ sent: false as const, reason: "not_configured" as const });
}
