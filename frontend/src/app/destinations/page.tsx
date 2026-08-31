import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DestinationsClient from "./DestinationsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore Destinations — Trip-Go",
  description: "Browse 200+ breathtaking travel destinations across India and beyond. Filter by category and find your perfect place to visit.",
};

export default function DestinationsPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <DestinationsClient />
      </main>
      <Footer />
    </>
  );
}
