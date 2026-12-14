import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Love Calculator by Name | Free Love Percentage Test",
  description:
    "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen overflow-x-clip bg-surface-page text-ink">
          <Header />
          <main className="min-w-0">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
