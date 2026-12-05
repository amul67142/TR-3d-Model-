import type { Metadata } from "next";
import { Suspense } from "react";
import { Open_Sans, Belleza } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Enquire from "@/components/Enquire";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const belleza = Belleza({
  variable: "--font-belleza",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Trident Lake Park | Online Booking Demo",
  description:
    "Demo of an online inventory and booking flow for Trident Lake Park.",
  icons: { icon: "/trident/favicon.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${openSans.variable} ${belleza.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Suspense fallback={<div className="min-h-[70vh]" />}>{children}</Suspense>
          </main>
          <Footer />
          <Suspense fallback={null}>
            <Enquire />
          </Suspense>
      </body>
    </html>
  );
}
