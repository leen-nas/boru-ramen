import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { FlyToCartLayer } from "@/components/fly-to-cart-layer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { PageTransition } from "@/components/page-transition";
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
  title: "Boru Ramen, Gemmayzeh, Beirut",
  description:
    "A small ramen counter in Gemmayzeh, Beirut. Five bowls, broth simmered daily.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Header />
        {/* Bottom padding on mobile reserves room for the fixed cart bar
            so it never overlaps a page's own bottom content — kept even
            when the cart's empty (and the bar is hidden) to avoid the
            page's height jumping around as items are added/removed. */}
        <main className="flex flex-1 flex-col pb-24 sm:pb-0">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        {/* Mounted once at the root: the drawer, flying-bubble overlay,
            and mobile cart bar need to render above every page, not
            per-route. */}
        <CartDrawer />
        <FlyToCartLayer />
        <MobileCartBar />
      </body>
    </html>
  );
}
