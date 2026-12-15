import type { Metadata } from "next";
import { headers } from "next/headers";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "PMT Score Checker", template: "%s | PMT Score Checker" },
  description: "An independent, unofficial Bangla-first household PMT score estimator.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  robots: { index: true, follow: true },
  referrer: "no-referrer",
  openGraph: {
    type: "website",
    title: "PMT Score Checker",
    description: "An independent, unofficial Bangla-first household PMT score estimator.",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512 }],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const headerStore = await headers();
  const locale = headerStore.get("x-next-intl-locale") === "en" ? "en" : "bn";

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${hindSiliguri.variable} ${inter.variable} antialiased`}>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
