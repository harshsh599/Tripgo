import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PackagesClient from "./PackagesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Holiday Packages — Trip-Go",
  description: "Explore curated holiday, honeymoon, family, adventure, and group tour packages across India.",
};

export default function PackagesPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <Suspense fallback={<div className="container-custom" style={{ padding: "4rem 0", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>Loading packages...</div>}>
          <PackagesClient />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
