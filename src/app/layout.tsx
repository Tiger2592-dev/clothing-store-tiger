import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { brand } from "@/lib/store";
import { StoreProvider } from "@/context/StoreProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Shell from "@/components/Shell";
import FittingRoom from "@/components/fitting-room/FittingRoom";
import CartDrawer from "@/components/cart/CartDrawer";
import MobileTryOnButton from "@/components/fitting-room/MobileTryOnButton";
import Toast from "@/components/Toast";

const font = Inter({ subsets: ["latin"], variable: "--font-main", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${brand.name} · ${brand.tagline ?? ""}`, template: `%s · ${brand.name}` },
  description: brand.hero.subtext,
};

export const viewport: Viewport = { themeColor: brand.colors.background, width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Brand colours from data/store.json become CSS variables (--c-accent, --c-background, ...)
  const vars = Object.fromEntries(Object.entries(brand.colors).map(([k, v]) => [`--c-${k}`, v])) as React.CSSProperties;

  return (
    <html lang="en" style={vars} className={font.variable}>
      <body className="min-h-dvh font-sans">
        <StoreProvider>
          <Header />
          <Shell>
            <main className="min-h-[70vh]">{children}</main>
            <Footer />
          </Shell>
          <FittingRoom />
          <CartDrawer />
          <MobileTryOnButton />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
