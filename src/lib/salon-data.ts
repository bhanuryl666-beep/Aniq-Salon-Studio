import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  calculateCustomerPosition,
  calculateQueueWaitTime,
} from "@/lib/service-durations";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type QueueStatus = "waiting" | "serving" | "done" | "cancelled";

export type Appointment = {
  id: string;
  name: string;
  phone: string;
  service: string;
  preferredDate: string;
  preferredTimeSlot: string;
  preferredProfessional: string;
  notifyOnWhatsApp: boolean;
  waitlist: boolean;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
};

export type QueueEntry = {
  id: string;
  token: number;
  name: string;
  phone: string;
  service: string;
  status: QueueStatus;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
};

export type SalonSettings = {
  phone: string;
  whatsapp: string;
  address: string;
  mapQuery: string;
  mapUrl: string;
  businessHours: string;
};

export type SalonData = {
  appointments: Appointment[];
  queue: QueueEntry[];
  currentToken: number;
  lastToken: number;
  settings: SalonSettings;
};

const currentBusinessHours = "9:00 AM - 10:30 PM, all days";

const defaultData: SalonData = {
  appointments: [],
  queue: [],
  currentToken: 1,
  lastToken: 0,
  settings: {
    phone: "+91 77023 39126",
    whatsapp: "919581774466",
    address: "Opposite Tirumala Function Hall, Dachepalli, Palnadu, Andhra Pradesh, India",
    mapQuery: "16.5943732,79.738387",
    mapUrl: "https://maps.app.goo.gl/mjRkHo3LDdjcRXBB7",
    businessHours: currentBusinessHours,
  },
};

const dataDirectory = process.env.DATA_DIR ?? path.join(process.cwd(), ".data");
const dataFile = path.join(dataDirectory, "aniq-salon.json");
let mutationQueue = Promise.resolve();

export async function readSalonData(): Promise<SalonData> {
  try {
    const raw = await readFile(dataFile, "utf8");
    const stored = JSON.parse(raw) as Partial<SalonData>;
    const storedSettings: Partial<SalonSettings> = stored.settings ?? {};

    return {
      ...defaultData,
      ...stored,
      settings: {
        ...defaultData.settings,
        ...storedSettings,
        mapQuery:
          storedSettings.mapQuery === "Aniq Salon and Tattoos" ||
          storedSettings.mapQuery === "Aniq Salon and Tattoos Dachepalli" ||
          storedSettings.mapQuery ===
            "Opposite Tirumala Function Hall, Dachepalli, Palnadu, Andhra Pradesh, India"
            ? defaultData.settings.mapQuery
            : storedSettings.mapQuery ?? defaultData.settings.mapQuery,
        phone:
          storedSettings.phone === "+91 98765 43210"
            ? defaultData.settings.phone
            : storedSettings.phone ?? defaultData.settings.phone,
        whatsapp:
          storedSettings.whatsapp === "919876543210"
            ? defaultData.settings.whatsapp
            : storedSettings.whatsapp ?? defaultData.settings.whatsapp,
        address: storedSettings.address ?? defaultData.settings.address,
        mapUrl: storedSettings.mapUrl ?? defaultData.settings.mapUrl,
        businessHours:
          storedSettings.businessHours === "10:00 AM - 9:00 PM, all days"
            ? currentBusinessHours
            : storedSettings.businessHours ?? currentBusinessHours,
      },
    };
  } catch {
    await writeSalonData(defaultData);
    return defaultData;
  }
}

export async function writeSalonData(data: SalonData) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(data, null, 2), "utf8");
}

export async function createAppointment(
  input: Omit<Appointment, "id" | "status" | "createdAt">,
) {
  return updateSalonData((data) => {
    const appointment: Appointment = {
      ...input,
      id: crypto.randomUUID(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    data.appointments.unshift(appointment);
    return appointment;
  });
}

export async function joinQueue(
  input: Pick<QueueEntry, "name" | "phone" | "service">,
) {
  return updateSalonData((data) => {
    const token = data.lastToken + 1;
    const hasActiveQueue = data.queue.some(
      (entry) => entry.status === "waiting" || entry.status === "serving",
    );
    const now = new Date().toISOString();
    const entry: QueueEntry = {
      ...input,
      id: crypto.randomUUID(),
      token,
      status: hasActiveQueue ? "waiting" : "serving",
      createdAt: now,
      startedAt: hasActiveQueue ? undefined : now,
    };

    data.lastToken = token;
    data.currentToken = hasActiveQueue ? data.currentToken : token;
    data.queue.push(entry);
    return entry;
  });
}

export async function serveNextWaitingCustomer() {
  return updateSalonData((data) => {
    const nextWaiting = data.queue
      .filter((entry) => entry.status === "waiting")
      .sort((a, b) => a.token - b.token)[0];

    if (nextWaiting) {
      nextWaiting.status = "serving";
      nextWaiting.startedAt = nextWaiting.startedAt ?? new Date().toISOString();
      data.currentToken = nextWaiting.token;
    }

    return data;
  });
}

export async function moveToNextToken() {
  return updateSalonData((data) => {
    const active = data.queue.find(
      (entry) => entry.token === data.currentToken && entry.status === "serving",
    );

    if (active) {
      active.status = "done";
      active.completedAt = new Date().toISOString();
    }

    const nextWaiting = data.queue
      .filter((entry) => entry.status === "waiting")
      .sort((a, b) => a.token - b.token)[0];

    if (nextWaiting) {
      nextWaiting.status = "serving";
      nextWaiting.startedAt = nextWaiting.startedAt ?? new Date().toISOString();
      data.currentToken = nextWaiting.token;
    } else {
      data.currentToken = Math.min(data.currentToken + 1, data.lastToken || 1);
    }

    return data;
  });
}

export async function completeCurrentService() {
  return updateSalonData((data) => {
    const active = data.queue.find(
      (entry) => entry.token === data.currentToken && entry.status === "serving",
    );

    if (active) {
      active.status = "done";
      active.completedAt = new Date().toISOString();
    }

    return data;
  });
}

export async function skipQueueEntry(id: string) {
  return updateSalonData((data) => {
    const entry = data.queue.find((item) => item.id === id);

    if (entry) {
      entry.status = "cancelled";

      if (entry.token === data.currentToken) {
        const nextWaiting = data.queue
          .filter((item) => item.status === "waiting")
          .sort((a, b) => a.token - b.token)[0];

        if (nextWaiting) {
          nextWaiting.status = "serving";
          nextWaiting.startedAt = nextWaiting.startedAt ?? new Date().toISOString();
          data.currentToken = nextWaiting.token;
        }
      }
    }

    return data;
  });
}

export async function removeQueueEntry(id: string) {
  return updateSalonData((data) => {
    data.queue = data.queue.filter((entry) => entry.id !== id);
    return data;
  });
}

export async function resetQueue() {
  return updateSalonData((data) => {
    data.queue = [];
    data.currentToken = 1;
    data.lastToken = 0;
    return data;
  });
}

export function publicSalonData(data: SalonData) {
  const activeQueue = data.queue
    .filter((entry) => entry.status === "serving" || entry.status === "waiting")
    .sort((a, b) => a.token - b.token);
  const publicQueue = activeQueue.map(({ token, service, status, createdAt, startedAt }) => ({
    token,
    service,
    status,
    createdAt,
    startedAt,
  }));
  const nowServing = publicQueue.find((entry) => entry.status === "serving") ?? null;

  return {
    currentToken: data.currentToken,
    lastToken: data.lastToken,
    currentQueueLength: activeQueue.length,
    estimatedWait: calculateQueueWaitTime(activeQueue),
    nowServing,
    queue: publicQueue,
    appointments: [],
    settings: data.settings,
  };
}

export function adminSalonData(data: SalonData) {
  return {
    ...publicSalonData(data),
    nowServing:
      data.queue.find(
        (entry) => entry.token === data.currentToken && entry.status === "serving",
      ) ?? null,
    appointments: data.appointments,
    queue: [...data.queue].sort((a, b) => b.token - a.token),
  };
}

export function queuePositionFor(data: SalonData, entry: QueueEntry) {
  const activeQueue = data.queue
    .filter((item) => item.status === "serving" || item.status === "waiting")
    .sort((a, b) => a.token - b.token);

  return calculateCustomerPosition(activeQueue, entry.id);
}

async function updateSalonData<T>(updater: (data: SalonData) => T | Promise<T>) {
  const run = mutationQueue.then(async () => {
    const data = await readSalonData();
    const result = await updater(data);
    await writeSalonData(data);
    return result;
  });

  mutationQueue = run.then(
    () => undefined,
    () => undefined,
  );

  return run;
}
