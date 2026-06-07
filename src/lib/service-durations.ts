export const serviceDurations = {
  "hair cut": 30,
  "basic hair cut": 30,
  "premium hair cut": 30,
  haircut: 30,
  "beard styling": 30,
  beard: 30,
  "shaving / trimming": 30,
  shaving: 30,
  trimming: 30,
  "hair cut + beard": 45,
  "haircut + beard": 45,
  "hair spa": 60,
  facial: 60,
  "tattoo consultation": 30,
  "tattoo session": 120,
} as const;

export type QueueService = {
  service: string;
};

export function getServiceDuration(service: string) {
  const normalizedService = service.trim().toLowerCase();

  return serviceDurations[normalizedService as keyof typeof serviceDurations] ?? 0;
}

export function calculateQueueWaitTime(queue: QueueService[]) {
  return queue.reduce((total, entry) => total + getServiceDuration(entry.service), 0);
}

export function calculateCustomerPosition<T extends QueueService & { id: string }>(
  activeQueue: T[],
  customerId: string,
) {
  const customerIndex = activeQueue.findIndex((entry) => entry.id === customerId);
  const customersAhead = customerIndex === -1 ? 0 : customerIndex;
  const estimatedWait =
    customerIndex === -1 ? 0 : calculateQueueWaitTime(activeQueue.slice(0, customerIndex));

  return {
    customersAhead,
    estimatedWait,
  };
}
