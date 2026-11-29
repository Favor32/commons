import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { MobileNav } from "./components/mobile-nav";
import { Suspense } from "react";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "COMMONS",
  description: "Your community. Your opportunities. Your money.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
                  <body className="min-h-full flex flex-col pb-14 md:pb-0">
        <Providers>
          {children}
          <Suspense fallback={null}>
            <MobileNav />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}