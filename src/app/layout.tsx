import type { Metadata, Viewport } from "next";
import { Manrope, Inter, Barlow_Condensed, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const barlow = Barlow_Condensed({ variable: "--font-barlow", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-serif", subsets: ["latin"], style: ["italic", "normal"], weight: ["600", "700"], display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.blackvectorsecurity.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Black Vector Security | Protection Without Compromise", template: "%s | Black Vector Security" },
  description: "Integrated security, risk management and protective solutions for businesses, institutions and communities in Ontario and Alberta, Canada.",
  openGraph: { type: "website", images: [{ url: "/images/hero/hero-desktop.webp", width: 1600, height: 900, alt: "Black Vector Security Group Inc." }], siteName: "Black Vector Security Group Inc.", locale: "en_CA" },
  twitter: { card: "summary_large_image", images: ["/images/hero/hero-desktop.webp"] },
  icons: { icon: "/brand/black-vector-logo.webp" },
};
export const viewport: Viewport = { themeColor: "#101114" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${manrope.variable} ${inter.variable} ${barlow.variable} ${playfair.variable}`}>
      <body className="min-h-dvh">
        {children}
        <Toaster theme="dark" richColors position="top-right" />
      </body>
    </html>
  );
}
