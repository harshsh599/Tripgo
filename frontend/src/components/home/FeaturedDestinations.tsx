"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  Beach: { bg: "rgba(6,182,212,0.12)", text: "#67E8F9", border: "rgba(6,182,212,0.2)" },
  "Hill Station": { bg: "rgba(99,102,241,0.12)", text: "#A5B4FC", border: "rgba(99,102,241,0.2)" },
  Heritage: { bg: "rgba(217,119,6,0.12)", text: "#FCD34D", border: "rgba(217,119,6,0.2)" },
  Cultural: { bg: "rgba(5,150,105,0.12)", text: "#6EE7B7", border: "rgba(5,150,105,0.2)" },
  Adventure: { bg: "rgba(220,38,38,0.12)", text: "#FCA5A5", border: "rgba(220,38,38,0.2)" },
  Religious: { bg: "rgba(124,58,237,0.12)", text: "#C4B5FD", border: "rgba(124,58,237,0.2)" },
};

const placeholderGradients = [
  "linear-gradient(135deg, #0066FF 0%, #00D4AA 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #0066FF 100%)",
  "linear-gradient(135deg, #d97706 0%, #dc2626 100%)",
  "linear-gradient(135deg, #059669 0%, #0066FF 100%)",
  "linear-gradient(135deg, #dc2626 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #0066FF 0%, #06b6d4 100%)",
];

export default function FeaturedDestinations() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api.getDestinations("limit=6")
      .then((res: any) => {
        if (isMounted && res.destinations) {
          setDestinations(res.destinations);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  return (
    <section style={{ padding: "6rem 0", background: "#0A0E1A" }}>
      <div className="container-custom">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <MapPin size={16} color="#0066FF" />
            <span style={{ color: "#0066FF", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Popular Destinations
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: "1rem" }}>
            Explore <span className="gradient-text">Top Destinations</span>
          </h2>
          <p className="section-subtitle" style={{ maxWidth: "520px", margin: "0 auto" }}>
            From serene beaches to majestic mountains — discover India's most breathtaking places.
          </p>
        </div>

        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}>
          {destinations.map((dest, i) => {
            const catStyle = categoryColors[dest.category] || categoryColors.Beach;
            const bgImage = (Array.isArray(dest.images) && dest.images[0]) || dest.image_url;
            return (
              <Link key={dest.id} href={`/destinations/${dest.id}`} style={{ textDecoration: "none" }}>
                <div className="card" style={{ cursor: "pointer", height: "100%", display: "flex", flexDirection: "column" }}>
                  {/* Image banner */}
                  <div style={{
                    height: "200px",
                    background: bgImage ? `url(${bgImage}) center/cover no-repeat` : placeholderGradients[i % placeholderGradients.length],
                    position: "relative",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "1rem",
                  }}>
                    <div style={{
                      position: "absolute", inset: 0,
                      background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7))",
                    }} />
                    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                      <div style={{
                        background: catStyle.bg,
                        border: `1px solid ${catStyle.border}`,
                        borderRadius: "9999px",
                        padding: "0.25rem 0.625rem",
                        color: catStyle.text,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}>
                        {dest.category}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.25rem", color: "white" }}>
                        {dest.name}
                      </h3>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", marginBottom: "0.75rem" }}>
                        <MapPin size={12} />
                        {dest.location}
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", lineHeight: 1.6 }}>
                        {dest.description}
                      </p>
                    </div>
                    <div style={{
                      marginTop: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                      color: "#0066FF",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                    }}>
                      Explore <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* View all */}
        <div style={{ textAlign: "center" }}>
          <Link href="/destinations" className="btn-secondary">
            View All Destinations
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
