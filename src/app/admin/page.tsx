"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Appointment, QueueEntry } from "@/lib/salon-data";

type AdminSnapshot = {
  currentToken: number;
  currentQueueLength: number;
  estimatedWait: number;
  nowServing: QueueEntry | null;
  queue: QueueEntry[];
  appointments: Appointment[];
};

const emptySnapshot: AdminSnapshot = {
  currentToken: 1,
  currentQueueLength: 0,
  estimatedWait: 0,
  nowServing: null,
  queue: [],
  appointments: [],
};

export default function AdminPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [snapshot, setSnapshot] = useState<AdminSnapshot>(emptySnapshot);

  const loadAdminData = useCallback(async () => {
    const response = await fetch("/api/admin/queue", { cache: "no-store" });

    if (response.status === 401) {
      setSignedIn(false);
      setLoading(false);
      return;
    }

    if (response.ok) {
      setSnapshot((await response.json()) as AdminSnapshot);
      setSignedIn(true);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Signing in...");

    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      setMessage(result.error ?? "Login failed.");
      return;
    }

    setSignedIn(true);
    setMessage("");
    await loadAdminData();
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setSignedIn(false);
    setSnapshot(emptySnapshot);
  }

  async function queueAction(action: string, id?: string) {
    setMessage("Updating queue...");

    const response = await fetch("/api/admin/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id }),
    });
    const result = await response.json();

    if (!response.ok) {
      setMessage(result.error ?? "Queue update failed.");
      return;
    }

    setSnapshot(result);
    setMessage(
      result.notification?.sent ? "Queue updated. Customer WhatsApp sent." : "Queue updated.",
    );
  }

  return (
    <main className="min-h-screen bg-black px-4 py-6 text-white sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#D4AF37] sm:tracking-[0.32em]">
              Aniq Salon Admin
            </p>
            <h1 className="mt-3 text-3xl font-black uppercase leading-tight sm:text-6xl">
              Queue Dashboard
            </h1>
          </div>
          {signedIn ? (
            <button
              onClick={logout}
              className="min-h-12 border border-white/15 px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              Logout
            </button>
          ) : null}
        </div>

        {loading ? (
          <div className="glass-panel mt-8 p-6 text-white/65">Loading admin dashboard...</div>
        ) : null}

        {!loading && !signedIn ? (
          <form onSubmit={login} className="glass-panel mt-8 grid max-w-xl gap-4 p-5 sm:p-7">
            <label className="field-label">
              Admin password
              <input
                className="field-input"
                name="password"
                placeholder="Enter admin password"
                required
                type="password"
              />
            </label>
            <button className="primary-action bg-[#D4AF37] text-black hover:bg-white">
              Secure Login
            </button>
          </form>
        ) : null}

        {signedIn ? (
          <div className="mt-8 grid gap-6">
            <div className="grid gap-4 md:grid-cols-3">
              <MetricCard label="Now serving" value={snapshot.nowServing ? `#${snapshot.nowServing.token}` : "None"} />
              <MetricCard label="Queue length" value={snapshot.currentQueueLength} />
              <MetricCard label="Estimated wait" value={`${snapshot.estimatedWait}m`} />
            </div>

            <div className="glass-panel p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.28em] text-[#D4AF37]">
                    View Queue
                  </p>
                  <h2 className="mt-2 text-3xl font-black uppercase">Customer List</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    onClick={() => queueAction("serve-next")}
                    className="min-h-12 bg-white px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-black transition hover:bg-[#D4AF37]"
                  >
                    Next Customer
                  </button>
                  <button
                    onClick={() => queueAction("complete")}
                    className="min-h-12 border border-[#D4AF37]/60 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
                  >
                    Complete Service
                  </button>
                  <button
                    onClick={() => queueAction("reset")}
                    className="min-h-12 border border-red-400/50 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-red-200 transition hover:bg-red-500/20"
                  >
                    Reset Queue
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                {snapshot.queue.length === 0 ? (
                  <p className="border border-white/10 bg-black/35 p-4 text-sm text-white/55">
                    No active queue right now.
                  </p>
                ) : null}

                {snapshot.queue.map((entry) => (
                  <article
                    key={entry.id}
                    className="grid gap-4 border border-white/10 bg-black/35 p-4 lg:grid-cols-[1fr_auto]"
                  >
                    <div>
                      <p className="text-lg font-black">
                        Token #{entry.token} · {entry.name}
                      </p>
                      <p className="mt-1 text-sm text-white/55">
                        {entry.phone} · {entry.service} · {entry.status}
                      </p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-2">
                      <button
                        onClick={() => queueAction("skip", entry.id)}
                        className="min-h-11 border border-white/15 px-3 py-2 text-xs font-black uppercase tracking-[0.1em] text-white/70 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                      >
                        Skip Customer
                      </button>
                      <button
                        onClick={() => queueAction("remove", entry.id)}
                        className="min-h-11 border border-red-400/50 px-3 py-2 text-xs font-black uppercase tracking-[0.1em] text-red-200 transition hover:bg-red-500/20"
                      >
                        Remove Customer
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {message ? (
          <p className="mt-5 border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3 text-sm font-semibold text-[#D4AF37]">
            {message}
          </p>
        ) : null}
      </section>
    </main>
  );
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-white/10 bg-white/[0.04] p-5">
      <p className="text-xs font-black uppercase tracking-[0.22em] text-white/45">
        {label}
      </p>
      <p className="mt-4 text-3xl font-black text-[#D4AF37]">{value}</p>
    </div>
  );
}
