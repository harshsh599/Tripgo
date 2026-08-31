import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Trip-Go — Your Complete Travel Platform",
  description:
    "Discover destinations, book hotels, transport, and holiday packages all in one place. Trip-Go is your comprehensive travel companion.",
  keywords: "travel, tourism, hotel booking, holiday packages, trip planning",
  openGraph: {
    title: "Trip-Go — Your Complete Travel Platform",
    description: "Discover destinations, book hotels, and plan your perfect trip.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="scroll-smooth">
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
