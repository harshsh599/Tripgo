import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MapPin, Clock, Camera, ArrowLeft, Hotel, Package } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

async function getDestinationData(id: string) {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const res = await fetch(`${apiBase}/destinations/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.destination || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const dest = await getDestinationData(id);
  return {
    title: dest ? `${dest.name} Travel Guide — Trip-Go` : "Destination — Trip-Go",
    description: dest?.description?.slice(0, 155),
  };
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dest = await getDestinationData(id);

  if (!dest) {
    return (
      <>
        <Navbar />
        <main style={{ paddingTop: "120px", minHeight: "100vh", textAlign: "center" }}>
          <h1 style={{ color: "white", marginBottom: "1rem" }}>Destination Not Found</h1>
          <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: "2rem" }}>The destination you requested does not exist or has been removed.</p>
          <Link href="/destinations" className="btn-primary">Browse Destinations</Link>
        </main>
        <Footer />
      </>
    );
  }

  const bgImage = (Array.isArray(dest.images) && dest.images[0]) || dest.image_url;
  const attractions = Array.isArray(dest.attractions) && dest.attractions.length > 0
    ? dest.attractions
    : ["Sightseeing", "Local Culture", "Photography", "Cuisine"];

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        {/* Hero */}
        <div style={{
          height: "420px",
          background: bgImage ? `url(${bgImage}) center/cover no-repeat` : "linear-gradient(135deg, #0066FF, #00D4AA)",
          position: "relative",
          display: "flex", alignItems: "flex-end",
        }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8))" }} />
          <div className="container-custom" style={{ position: "relative", paddingBottom: "2.5rem" }}>
            <Link href="/destinations" style={{
              display: "inline-flex", alignItems: "center", gap: "0.4rem",
              color: "rgba(255,255,255,0.75)", textDecoration: "none",
              fontSize: "0.875rem", marginBottom: "1rem",
            }}>
              <ArrowLeft size={15} /> Back to Destinations
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <span style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "9999px", padding: "0.25rem 0.75rem", color: "white", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>
                {dest.category}
              </span>
            </div>
            <h1 style={{ color: "white", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 900, letterSpacing: "-0.03em" }}>
              {dest.name}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "rgba(255,255,255,0.75)", marginTop: "0.5rem" }}>
              <MapPin size={15} />{dest.location}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container-custom" style={{ padding: "3rem 1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "2.5rem" }}>
            {/* Main */}
            <div>
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "1rem", padding: "1.75rem", marginBottom: "1.5rem",
              }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white", marginBottom: "1rem" }}>About {dest.name}</h2>
                <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.75, fontSize: "0.95rem" }}>{dest.description}</p>
              </div>

              {/* Attractions */}
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "1rem", padding: "1.75rem", marginBottom: "1.5rem",
              }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Camera size={20} color="#0066FF" /> Top Attractions
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem" }}>
                  {attractions.map((attr: string, i: number) => (
                    <div key={attr} style={{
                      padding: "0.875rem",
                      background: "rgba(0,102,255,0.06)",
                      border: "1px solid rgba(0,102,255,0.12)",
                      borderRadius: "0.75rem",
                      color: "rgba(255,255,255,0.75)",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                    }}>
                      {i + 1}. {attr}
                    </div>
                  ))}
                </div>
              </div>

              {/* Best time */}
              <div style={{
                background: "rgba(0,212,170,0.05)", border: "1px solid rgba(0,212,170,0.12)",
                borderRadius: "1rem", padding: "1.5rem",
                display: "flex", alignItems: "center", gap: "1rem",
              }}>
                <div style={{ width: "44px", height: "44px", background: "rgba(0,212,170,0.12)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Clock size={20} color="#00D4AA" />
                </div>
                <div>
                  <div style={{ color: "#00D4AA", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>Best Time to Visit</div>
                  <div style={{ color: "white", fontWeight: 600 }}>{dest.best_time_to_visit || "October to March"}</div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.5rem" }}>
                <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1rem" }}>Book Your Trip</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <Link href={`/hotels?destination_name=${dest.name}`} className="btn-primary" style={{ justifyContent: "center" }}>
                    <Hotel size={16} /> Find Hotels
                  </Link>
                  <Link href={`/packages?destination=${dest.name}`} className="btn-secondary" style={{ justifyContent: "center" }}>
                    <Package size={16} /> View Packages
                  </Link>
                </div>
              </div>

              <div style={{ background: "rgba(255,107,53,0.06)", border: "1px solid rgba(255,107,53,0.12)", borderRadius: "1rem", padding: "1.5rem" }}>
                <h3 style={{ color: "white", fontWeight: 700, marginBottom: "0.75rem" }}>Travel Tips</h3>
                <ul style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", lineHeight: 1.7, paddingLeft: "1.1rem" }}>
                  <li>Book accommodation well in advance during peak season.</li>
                  <li>Carry local currency for street markets and local vendors.</li>
                  <li>Respect local customs and dress codes when visiting religious sites.</li>
                  <li>Try local cuisine at recommended establishments.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
