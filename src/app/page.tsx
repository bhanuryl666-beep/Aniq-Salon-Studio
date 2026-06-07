"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Appointment, QueueEntry, SalonSettings } from "@/lib/salon-data";

type SalonSnapshot = {
  currentToken: number;
  lastToken: number;
  currentQueueLength: number;
  estimatedWait: number;
  nowServing: QueueEntry | null;
  queue: QueueEntry[];
  appointments: Appointment[];
  settings: SalonSettings;
};

type QueueReceipt = {
  token: number;
  customersAhead: number;
  estimatedWait: number;
};

const services = [
  {
    category: "Grooming",
    name: "Basic Hair Cut",
    price: "Rs. 99",
    detail: "Clean daily haircut with a sharp professional finish.",
  },
  {
    category: "Grooming",
    name: "Shaving / Trimming",
    price: "Rs. 49",
    detail: "Quick shave, beard trim and clean line-up.",
  },
  {
    category: "Grooming",
    name: "Hair Cut + Beard",
    price: "Custom",
    detail: "Combined haircut and beard styling session.",
  },
  {
    category: "Grooming",
    name: "Head Wash",
    price: "Rs. 49",
    detail: "Refreshing wash before or after your service.",
  },
  {
    category: "Grooming",
    name: "Hair Straightening",
    price: "Rs. 999",
    detail: "Smooth styling for a sleek, polished look.",
  },
  {
    category: "Grooming",
    name: "Hair Keratin",
    price: "Rs. 1999",
    detail: "Keratin treatment for smoother, manageable hair.",
  },
  {
    category: "Colours",
    name: "Pointed Colour",
    price: "Rs. 149",
    detail: "Focused colour touch-up for selected sections.",
  },
  {
    category: "Colours",
    name: "Natural Black Gel",
    price: "Rs. 199",
    detail: "Natural black gel colour application.",
  },
  {
    category: "Colours",
    name: "Streax Natural Black",
    price: "Rs. 299",
    detail: "Streax black colour service.",
  },
  {
    category: "Colours",
    name: "Matrix Natural Black",
    price: "Rs. 399",
    detail: "Matrix natural black colour service.",
  },
  {
    category: "Colours",
    name: "Loreal Natural Black",
    price: "Rs. 499",
    detail: "Loreal natural black colour service.",
  },
  {
    category: "Colours",
    name: "Loreal Inoa Natural Black",
    price: "Rs. 599",
    detail: "Premium Loreal Inoa natural black colour.",
  },
  {
    category: "Beauty",
    name: "Tan Pack",
    price: "Rs. 249 / 299",
    detail: "Tan removal pack for brighter skin tone.",
  },
  {
    category: "Beauty",
    name: "Face Scrub",
    price: "Rs. 249",
    detail: "Exfoliating scrub for a fresh clean-up.",
  },
  {
    category: "Beauty",
    name: "Scrub With Steam",
    price: "Rs. 349",
    detail: "Face scrub paired with steam for deeper cleansing.",
  },
  {
    category: "Beauty",
    name: "Face Massage",
    price: "Rs. 249 / 299",
    detail: "Relaxing face massage for glow and circulation.",
  },
  {
    category: "Beauty",
    name: "Face Pack",
    price: "Rs. 249",
    detail: "Skin care face pack for daily freshness.",
  },
  {
    category: "Beauty",
    name: "Basic Facial",
    price: "Rs. 499",
    detail: "Essential facial clean-up and skin refresh.",
  },
  {
    category: "Beauty",
    name: "Fruit Facial",
    price: "Rs. 999",
    detail: "Fruit facial for a bright, healthy finish.",
  },
  {
    category: "Beauty",
    name: "Silver Facial",
    price: "Rs. 1199",
    detail: "Premium silver facial for event-ready skin.",
  },
  {
    category: "Beauty",
    name: "Gold Facial",
    price: "Rs. 1499",
    detail: "Luxury gold facial with a polished glow.",
  },
  {
    category: "Beauty",
    name: "Diamond Facial",
    price: "Rs. 1499",
    detail: "Diamond facial for a high-end skin finish.",
  },
  {
    category: "Spa",
    name: "Head Massage",
    price: "Rs. 89",
    detail: "Relaxing head massage service.",
  },
  {
    category: "Spa",
    name: "Warm Oil Massage",
    price: "Rs. 149",
    detail: "Warm oil massage for scalp relaxation.",
  },
  {
    category: "Spa",
    name: "Scalp Massage With Steam",
    price: "Rs. 249",
    detail: "Scalp massage with steam therapy.",
  },
  {
    category: "Spa",
    name: "Hair Spa",
    price: "Rs. 599",
    detail: "Nourishing hair spa for softness and shine.",
  },
  {
    category: "Spa",
    name: "Matrix Hair Spa",
    price: "Rs. 699",
    detail: "Matrix hair spa treatment.",
  },
  {
    category: "Spa",
    name: "Loreal Hair Spa",
    price: "Rs. 799",
    detail: "Loreal hair spa treatment.",
  },
  {
    category: "Spa",
    name: "Dandruff Treatment",
    price: "Rs. 999",
    detail: "Targeted dandruff treatment and scalp care.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Basic Pedicure",
    price: "Rs. 399",
    detail: "Essential foot care and grooming.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Basic Manicure",
    price: "Rs. 299",
    detail: "Essential hand and nail grooming.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Crystal Manicure",
    price: "Rs. 549",
    detail: "Crystal manicure for a premium hand-care finish.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Crystal Pedicure",
    price: "Rs. 599",
    detail: "Crystal pedicure for refreshed feet.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Advance Manicure",
    price: "Rs. 599",
    detail: "Advanced manicure care and finish.",
  },
  {
    category: "Pedicure & Manicure",
    name: "Advance Pedicure",
    price: "Rs. 799",
    detail: "Advanced pedicure care and finish.",
  },
  {
    category: "Tattoo",
    name: "Tattoo",
    price: "Rs. 350 / inch",
    detail: "Custom tattoo work priced per inch.",
  },
];

const tattooGallery = [
  {
    title: "Fine Line Script",
    image:
      "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Blackwork Detail",
    image:
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703a?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Custom Sleeve",
    image:
      "https://images.unsplash.com/photo-1542727365-19732a80dcfd?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Minimal Symbol",
    image:
      "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=900&q=80",
  },
];

const navItems = [
  "Home",
  "Services",
  "Tattoo Gallery",
  "Appointment Booking",
  "Live Queue Status",
  "Contact",
];

const bookingServices = [
  "Basic Hair Cut",
  "Premium Hair Cut",
  "Beard Styling",
  "Hair Cut + Beard",
  "Hair Spa",
  "Facial",
  "Tattoo Consultation",
  "Tattoo Session",
];

const timeSlots = buildTimeSlots(9 * 60, 22 * 60 + 30, 30);

const professionals = [
  "Any Available",
  "Senior Barber",
  "Hair Stylist",
  "Tattoo Artist",
];

const salonWhatsAppNumber = "919581774466";

const fallbackSnapshot: SalonSnapshot = {
  currentToken: 1,
  lastToken: 0,
  currentQueueLength: 0,
  estimatedWait: 0,
  nowServing: null,
  queue: [],
  appointments: [],
  settings: {
    phone: "+91 77023 39126",
    whatsapp: "919581774466",
    address: "Opposite Tirumala Function Hall, Dachepalli, Palnadu, Andhra Pradesh, India",
    mapQuery: "16.5943732,79.738387",
    mapUrl: "https://maps.app.goo.gl/mjRkHo3LDdjcRXBB7",
    businessHours: "9:00 AM - 10:30 PM, all days",
  },
};

export default function Home() {
  const [salon, setSalon] = useState<SalonSnapshot>(fallbackSnapshot);
  const [bookingMessage, setBookingMessage] = useState("");
  const [queueMessage, setQueueMessage] = useState("");
  const [queueReceipt, setQueueReceipt] = useState<QueueReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    salon.settings.mapQuery,
  )}&z=18&output=embed`;

  const refreshSalon = useCallback(async () => {
    const response = await fetch("/api/salon", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Could not load salon data.");
    }

    const snapshot = (await response.json()) as SalonSnapshot;
    setSalon(snapshot);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      try {
        const salonResponse = await fetch("/api/salon", { cache: "no-store" });

        if (!mounted) return;

        if (salonResponse.ok) {
          setSalon((await salonResponse.json()) as SalonSnapshot);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    boot();
    const timer = window.setInterval(() => {
      refreshSalon().catch(() => undefined);
    }, 5000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [refreshSalon]);

  function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const name = normalizeFormValue(data.name);
    const phone = normalizeFormValue(data.phone);
    const service = normalizeFormValue(data.service);
    const preferredTimeSlot = normalizeFormValue(data.preferredTimeSlot);
    const notes = normalizeFormValue(data.notes);

    if (!name || !phone || !service || !preferredTimeSlot) {
      setBookingMessage("Please fill name, phone, service, and preferred time.");
      return;
    }

    const message = buildWhatsAppMessage({
      name,
      phone,
      service,
      preferredTimeSlot,
      notes,
    });

    setBookingMessage("Redirecting to WhatsApp...");
    openWhatsAppChat(message);
    form.reset();
  }

  async function joinCustomerQueue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQueueMessage("Adding token...");

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      setQueueMessage(result.error ?? "Could not join queue.");
      return;
    }

    setSalon(result.salon);
    setQueueMessage(
      result.notification?.sent
        ? `Token #${result.entry.token} created. WhatsApp queue details sent.`
        : `Token #${result.entry.token} created for ${result.entry.name}.`,
    );
    setQueueReceipt({
      token: result.entry.token,
      customersAhead: result.position.customersAhead,
      estimatedWait: result.position.estimatedWait,
    });
    form.reset();
  }

  return (
    <main className="min-h-screen overflow-hidden bg-black pb-20 text-white lg:pb-0">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/65 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#home" className="group flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center border border-[#D4AF37]/70 bg-white text-sm font-black text-black transition group-hover:bg-[#D4AF37]">
              A
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-black uppercase tracking-[0.2em] sm:tracking-[0.28em]">
                Aniq
              </span>
              <span className="block max-w-[9.5rem] truncate text-[10px] uppercase tracking-[0.22em] text-white/55 sm:max-w-none sm:tracking-[0.36em]">
                Salon & Tattoos · Dachepalli
              </span>
            </span>
          </a>
          <div className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${slug(item)}`}
                className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/60 transition hover:text-[#D4AF37]"
              >
                {item}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="border border-white/15 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            Menu
          </button>
          <a
            href="#appointment-booking"
            className="hidden border border-[#D4AF37] bg-[#D4AF37] px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-black transition hover:bg-white sm:inline-flex"
          >
            Book
          </a>
        </div>
        {mobileMenuOpen ? (
          <div id="mobile-menu" className="border-t border-white/10 bg-black/95 px-4 py-4 lg:hidden">
            <div className="mx-auto grid max-w-7xl gap-2">
              {navItems.map((item) => (
                <a
                  key={item}
                  href={`#${slug(item)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-black uppercase tracking-[0.14em] text-white/75 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </nav>

      <section id="home" className="relative flex min-h-[100svh] items-end overflow-hidden pt-24">
        <div className="absolute inset-0 salon-interior" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(212,175,55,0.26),transparent_28%),linear-gradient(90deg,rgba(0,0,0,0.84),rgba(0,0,0,0.4),rgba(0,0,0,0.86))]" />
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-black to-transparent" />

        <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 pb-16 sm:px-6 md:pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-3xl animate-rise">
            <p className="mb-5 inline-flex border border-white/15 bg-white/10 px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#D4AF37] backdrop-blur sm:px-4 sm:text-xs sm:tracking-[0.32em]">
              Premium unisex salon and tattoo studio
            </p>
            <h1 className="max-w-5xl text-[clamp(2.65rem,14vw,5rem)] font-black uppercase leading-[0.92] tracking-normal text-white sm:text-7xl lg:text-8xl">
              Aniq Salon & Tattoos Dachepalli
            </h1>
            <p className="mt-6 max-w-xl text-xl font-semibold text-white/80 sm:text-2xl">
              Style, Precision & Art
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#appointment-booking"
                className="primary-action bg-[#D4AF37] text-black hover:bg-white"
              >
                Book Appointment
              </a>
              <a
                href="#live-queue-status"
                className="primary-action border border-white/25 bg-white/10 text-white backdrop-blur hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                View Queue
              </a>
            </div>
          </div>

          <div className="glass-panel self-end p-5 sm:p-6">
            <QueueSummary salon={salon} loading={loading} compact />
          </div>
        </div>
      </section>

      <section id="services" className="section-shell">
        <SectionIntro
          eyebrow="Services"
          title="Complete service menu with transparent prices."
          copy="Grooming, colours, beauty care, spa treatments, manicure, pedicure and tattoo services from the Dachepalli studio."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <article key={service.name} className="service-card group">
              <p className="mb-4 text-xs font-black uppercase tracking-[0.24em] text-[#D4AF37]">
                {service.category}
              </p>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-2xl font-black uppercase">{service.name}</h3>
                <span className="whitespace-nowrap text-sm font-bold text-[#D4AF37]">
                  {service.price}
                </span>
              </div>
              <p className="mt-5 text-sm leading-6 text-white/62">{service.detail}</p>
              <div className="mt-8 h-px bg-gradient-to-r from-[#D4AF37] via-white/15 to-transparent" />
            </article>
          ))}
        </div>
      </section>

      <section id="tattoo-gallery" className="section-shell bg-[#050505]">
        <SectionIntro
          eyebrow="Tattoo gallery"
          title="Black ink, clean compositions, custom concepts."
          copy="A premium grid for flash previews, detail shots, healed work and future portfolio updates."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tattooGallery.map((tattoo) => (
            <article key={tattoo.title} className="gallery-card group">
              <Image
                src={tattoo.image}
                alt={tattoo.title}
                width={900}
                height={900}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="h-80 w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                  {tattoo.title}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="appointment-booking"
        className="section-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]"
      >
        <SectionIntro
          eyebrow="Appointment booking"
          title="Skip the wait."
          copy="Reserve your chair, check your queue position, and arrive when it's your turn."
        />
        <div className="grid gap-5">
          <QueueSummary salon={salon} loading={loading} />

          <form onSubmit={handleBooking} className="glass-panel grid gap-4 p-5 sm:p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="name" placeholder="Your name" required />
              <Field
                label="Phone / WhatsApp Number"
                name="phone"
                placeholder="+91 77023 39126"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field-label">
                Service
                <select className="field-input" name="service" required>
                  {bookingServices.map((service) => (
                    <option key={service}>{service}</option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                Preferred time slot
                <select className="field-input" name="preferredTimeSlot" required>
                  {timeSlots.map((slot) => (
                    <option key={slot}>{slot}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field-label">
              Preferred professional
              <select className="field-input" name="preferredProfessional" required>
                {professionals.map((professional) => (
                  <option key={professional}>{professional}</option>
                ))}
              </select>
            </label>
            <label className="field-label">
              Notes
              <textarea
                className="field-input min-h-32 resize-none"
                name="notes"
                placeholder="Tell us your preferred style, tattoo idea, or special request."
              />
            </label>
            <div className="grid gap-3">
              <label className="check-row">
                <input name="waitlist" type="checkbox" />
                <span>Add me to the waiting list if an earlier slot becomes available.</span>
              </label>
            </div>
            <button className="primary-action w-full bg-[#D4AF37] text-black hover:-translate-y-0.5 hover:bg-white">
              Reserve My Chair
            </button>
            {bookingMessage ? <StatusMessage>{bookingMessage}</StatusMessage> : null}
          </form>
        </div>
      </section>

      <section
        id="live-queue-status"
        className="section-shell grid gap-10 bg-[#050505] lg:grid-cols-[1fr_0.95fr]"
      >
        <div>
          <SectionIntro
            eyebrow="Live wait time"
            title="Skip the wait. Join before you arrive."
            copy="Join the queue online and check your live position before visiting the salon."
          />

          <div className="mt-8">
            <QueueSummary salon={salon} loading={loading} />
          </div>

          {queueReceipt ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <Metric label="Your token number" value={`#${queueReceipt.token}`} />
              <Metric label="Customers ahead" value={queueReceipt.customersAhead} />
              <Metric label="Estimated wait time" value={`${queueReceipt.estimatedWait}m`} />
            </div>
          ) : null}
        </div>

        <form onSubmit={joinCustomerQueue} className="glass-panel grid gap-4 p-5 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="name" placeholder="Your name" required />
            <Field
              label="Phone / WhatsApp Number"
              name="phone"
              placeholder="+91 77023 39126"
              required
            />
          </div>
          <label className="field-label">
            Service selection
            <select className="field-input" name="service" required>
              {[
                "Hair Cut",
                "Beard Styling",
                "Hair Cut + Beard",
                "Hair Spa",
                "Facial",
                "Tattoo Consultation",
                "Tattoo Session",
              ].map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          </label>
          <button className="primary-action w-full bg-[#D4AF37] text-black hover:-translate-y-0.5 hover:bg-white">
            Join Queue
          </button>
          {queueMessage ? <StatusMessage>{queueMessage}</StatusMessage> : null}
        </form>
      </section>

      <section id="contact" className="section-shell">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionIntro
              eyebrow="Contact"
              title="Visit the black-and-white studio."
              copy="Call, WhatsApp, or find us on the map before you visit Aniq Salon & Tattoos Dachepalli."
            />
            <div className="mt-8 grid gap-4">
              <a
                href={`https://wa.me/${salon.settings.whatsapp}`}
                className="contact-row bg-[#D4AF37] text-black hover:bg-white"
              >
                WhatsApp: +91 95817 74466
              </a>
              <a href={`tel:${salon.settings.phone.replaceAll(" ", "")}`} className="contact-row">
                Phone: {salon.settings.phone}
              </a>
              <address className="contact-row not-italic">
                Address: {salon.settings.address}
              </address>
              <div className="contact-row">Business hours: {salon.settings.businessHours}</div>
              <a
                href={salon.settings.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                Open location in Google Maps
              </a>
            </div>
          </div>
          <div className="overflow-hidden border border-white/10 bg-[#101010]">
            <iframe
              title="Aniq Salon and Tattoos Dachepalli location map"
              src={mapSrc}
              className="h-[320px] w-full sm:h-[420px]"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D4AF37]/60 bg-[linear-gradient(135deg,rgba(212,175,55,0.22),rgba(8,8,8,0.98)_38%,rgba(212,175,55,0.12))]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8">
          <div>
            <p className="text-lg font-black uppercase tracking-[0.22em] text-[#D4AF37]">
              Aniq Salon & Tattoos
            </p>
            <p className="mt-2 text-sm uppercase tracking-[0.22em] text-[#D4AF37]/75">
              Dachepalli
            </p>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
              Opposite Tirumala Function Hall, Dachepalli, Palnadu, Andhra Pradesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <a
              href="https://www.instagram.com/aniq_studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              Instagram
            </a>
            <a
              href="https://www.facebook.com/search/top?q=aniq%20studio"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              Facebook
            </a>
            <a
              href={salon.settings.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              Location
            </a>
          </div>
        </div>
        <div className="border-t border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-5 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
          Copyright &copy; {new Date().getFullYear()} Aniq Salon & Tattoos Dachepalli. All rights reserved.
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#D4AF37]/40 bg-black/92 px-3 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          <a href="#appointment-booking" className="mobile-action bg-[#D4AF37] text-black">
            Book
          </a>
          <a href="#live-queue-status" className="mobile-action border border-white/15 text-white">
            Queue
          </a>
          <a
            href={`https://wa.me/${salon.settings.whatsapp}`}
            className="mobile-action border border-[#D4AF37]/60 text-[#D4AF37]"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}

function QueueSummary({
  salon,
  loading,
  compact = false,
}: {
  salon: SalonSnapshot;
  loading: boolean;
  compact?: boolean;
}) {
  if (loading) {
    return (
      <div className="queue-info-card">
        <p className="text-sm font-semibold text-white/60">Loading live queue...</p>
      </div>
    );
  }

  if (!salon.nowServing && salon.currentQueueLength === 0) {
    return (
      <div className="queue-info-card">
        <p className="text-lg font-black text-[#D4AF37]">No active queue right now.</p>
        <p className="text-sm leading-6 text-white/60">
          Queue data will appear when customers join.
        </p>
      </div>
    );
  }

  return (
    <div className={compact ? "grid gap-4" : "queue-info-card"}>
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-white/45">
          Now serving
        </p>
        <p className="mt-2 text-2xl font-black text-[#D4AF37]">
          {salon.nowServing ? `Token #${salon.nowServing.token}` : "No customer serving"}
        </p>
      </div>
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-white/45">
          Current queue length
        </p>
        <p className="mt-2 text-2xl font-black">{salon.currentQueueLength}</p>
      </div>
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-white/45">
          Estimated wait time
        </p>
        <p className="mt-2 text-2xl font-black">{salon.estimatedWait}m</p>
      </div>
    </div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-black uppercase tracking-[0.32em] text-[#D4AF37]">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-black uppercase leading-tight sm:text-5xl">
        {title}
      </h2>
      <p className="mt-5 max-w-2xl text-base leading-7 text-white/60">{copy}</p>
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="field-label">
      {label}
      <input
        className="field-input"
        name={name}
        placeholder={placeholder}
        required={required}
        type={type}
      />
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/45">
        {label}
      </p>
      <p className="mt-4 text-4xl font-black text-[#D4AF37]">{value}</p>
    </div>
  );
}

function StatusMessage({ children }: { children: string }) {
  return (
    <p className="mt-4 border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3 text-sm font-semibold text-[#D4AF37]">
      {children}
    </p>
  );
}

function slug(item: string) {
  return item.toLowerCase().replaceAll(" ", "-");
}

function buildWhatsAppMessage({
  name,
  phone,
  service,
  preferredTimeSlot,
  notes,
}: {
  name: string;
  phone: string;
  service: string;
  preferredTimeSlot: string;
  notes: string;
}) {
  return [
    "Hi Aniq Salon & Tattoos,",
    "",
    "I would like to book a service.",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Service: ${service}`,
    `Preferred Time: ${preferredTimeSlot}`,
    "",
    "Notes:",
    notes || "No notes",
    "",
    "Please confirm my booking.",
    "",
    "Thank you.",
  ].join("\n");
}

function openWhatsAppChat(message: string) {
  const encodedMessage = encodeURIComponent(message);
  window.open(
    `https://wa.me/${salonWhatsAppNumber}?text=${encodedMessage}`,
    "_blank",
    "noopener,noreferrer",
  );
}

function normalizeFormValue(value: FormDataEntryValue | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

function buildTimeSlots(openMinutes: number, closeMinutes: number, stepMinutes: number) {
  const slots: string[] = [];

  for (let start = openMinutes; start < closeMinutes; start += stepMinutes) {
    slots.push(`${formatTime(start)} - ${formatTime(start + stepMinutes)}`);
  }

  return slots;
}

function formatTime(totalMinutes: number) {
  const hour24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;

  return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
}
