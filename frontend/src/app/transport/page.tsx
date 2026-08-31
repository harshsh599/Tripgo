import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TransportClient from "./TransportClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Transport — Trip-Go",
  description: "Book buses, flights, trains, and taxis for your travel. Compare options and book instantly.",
};

export default function TransportPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <TransportClient />
      </main>
      <Footer />
    </>
  );
}
