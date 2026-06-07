import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aniq Salon & Tattoos Dachepalli | Premium Unisex Salon and Tattoo Studio",
  description:
    "Book appointments, view live queue status, explore services and browse tattoo work at Aniq Salon & Tattoos Dachepalli.",
  keywords: [
    "Aniq Salon",
    "Aniq Salon Dachepalli",
    "unisex salon",
    "tattoo studio",
    "barbershop",
    "haircut",
    "beard styling",
    "tattoo design",
  ],
  openGraph: {
    title: "Aniq Salon & Tattoos Dachepalli",
    description: "Style, Precision & Art",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
