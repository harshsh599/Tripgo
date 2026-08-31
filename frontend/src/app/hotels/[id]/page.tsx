import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HotelDetailClient from "./HotelDetailClient";

export default async function HotelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <HotelDetailClient id={id} />
      </main>
      <Footer />
    </>
  );
}
