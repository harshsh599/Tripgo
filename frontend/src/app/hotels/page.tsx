import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HotelsClient from "./HotelsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Hotels — Trip-Go",
  description: "Find and book the best hotels across India. Filter by destination, price, and star rating.",
};

export default function HotelsPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <HotelsClient />
      </main>
      <Footer />
    </>
  );
}
