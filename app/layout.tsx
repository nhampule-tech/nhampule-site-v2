import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { PageTransitionLoader } from "@/components/layout/page-transition-loader";
import { CookieNotice } from "@/components/layout/cookie-notice";
import Navbar from "@/components/navbar";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

const outfit = Outfit({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nhampule.com"),
  title: "NHAMPULE | Advocacia e Solicitadoria Jurídica em Maputo",
  description:
    "Escritório em Maputo. Assistência a particulares, empresas e demais instituições públicas e privadas. Consultas presenciais e por videoconferência.",
  openGraph: {
    title: "NHAMPULE | Advocacia e Solicitadoria Jurídica em Maputo",
    description:
      "Escritório em Maputo. Assistência a particulares, empresas e demais instituições públicas e privadas. Consultas presenciais e por videoconferência.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", outfit.variable)}
    >
      <body className="min-h-full flex flex-col">
        <PageTransitionLoader />
        <Navbar />
        {children}
        <Footer />
        <Link
          href="https://wa.me/258844486666?text=Ol%C3%A1%2C%20gostaria%20de%20contactar%20o%20escrit%C3%B3rio%20NHAMPULE."
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp NHAMPULE"
          className="fixed bottom-4 right-4 z-[90] flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1FB658] md:bottom-5 md:right-5 md:h-14 md:w-14"
        >
          <MessageCircle aria-hidden="true" size={24} strokeWidth={1.8} />
        </Link>
        <CookieNotice />
      </body>
    </html>
  );
}
