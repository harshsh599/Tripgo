"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Clock, Users, ArrowRight, Star } from "lucide-react";
import { api } from "@/lib/api";

const typeBadgeColors: Record<string, { bg: string; text: string; border: string }> = {
  Holiday: { bg: "rgba(0,102,255,0.12)", text: "#60A5FA", border: "rgba(0,102,255,0.2)" },
  Honeymoon: { bg: "rgba(236,72,153,0.12)", text: "#F9A8D4", border: "rgba(236,72,153,0.2)" },
  Adventure: { bg: "rgba(22,163,74,0.12)", text: "#86EFAC", border: "rgba(22,163,74,0.2)" },
  Family: { bg: "rgba(245,158,11,0.12)", text: "#FCD34D", border: "rgba(245,158,11,0.2)" },
  Group: { bg: "rgba(139,92,246,0.12)", text: "#C4B5FD", border: "rgba(139,92,246,0.2)" },
};

const gradients = [
  "linear-gradient(135deg, #d97706, #f59e0b)",
  "linear-gradient(135deg, #ec4899, #f43f5e)",
  "linear-gradient(135deg, #16a34a, #059669)",
  "linear-gradient(135deg, #0066FF, #00D4AA)",
];

export default function PopularPackages() {
  const [packages, setPackages] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    api.getPackages("limit=4")
      .then((res: any) => {
        if (isMounted && res.packages) {
          setPackages(res.packages);
        }
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, []);

  return (
    <section style={{ padding: "6rem 0", background: "#050810" }}>
      <div className="container-custom">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <Package size={16} color="#FF6B35" />
            <span style={{ color: "#FF6B35", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Travel Packages
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: "1rem" }}>
            Curated <span className="gradient-text-orange">Holiday Packages</span>
          </h2>
          <p className="section-subtitle" style={{ maxWidth: "520px", margin: "0 auto" }}>
            Handpicked packages for every type of traveler — from romantic escapes to family adventures.
          </p>
        </div>

        {/* Package types filter */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center", marginBottom: "2.5rem" }}>
          {["All", "Holiday", "Honeymoon", "Family", "Adventure", "Group"].map(type => (
            <Link
              key={type}
              href={type === "All" ? "/packages" : `/packages?type=${type}`}
              style={{
                padding: "0.45rem 1.1rem",
                borderRadius: "9999px",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(255,255,255,0.6)",
                fontSize: "0.85rem",
                fontWeight: 600,
                textDecoration: "none",
                transition: "all 0.2s",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              {type}
            </Link>
          ))}
        </div>

        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}>
          {packages.map((pkg, i) => {
            const typeStyle = typeBadgeColors[pkg.type] || typeBadgeColors.Holiday;
            const bgImage = (Array.isArray(pkg.images) && pkg.images[0]) || pkg.image_url;
            return (
              <Link key={pkg.id} href={`/checkout?booking_type=Package&reference_id=${pkg.id}&amount=${pkg.price}`} style={{ textDecoration: "none" }}>
                <div className="card" style={{ cursor: "pointer", height: "100%", display: "flex", flexDirection: "column" }}>
                  {/* Image */}
                  <div style={{
                    height: "180px",
                    background: bgImage ? `url(${bgImage}) center/cover no-repeat` : gradients[i % gradients.length],
                    position: "relative",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    padding: "1rem",
                  }}>
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)" }} />
                    {/* Badge */}
                    <span style={{
                      position: "relative",
                      background: "rgba(0,0,0,0.5)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "9999px",
                      padding: "0.25rem 0.625rem",
                      color: "white",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                    }}>
                      {pkg.type}
                    </span>
                    {/* Price */}
                    <div style={{ position: "relative", textAlign: "right" }}>
                      <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.7rem" }}>Starting from</div>
                      <div style={{ color: "white", fontWeight: 800, fontSize: "1.3rem", lineHeight: 1 }}>
                        ₹{Number(pkg.price).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <span style={{
                          background: typeStyle.bg,
                          border: `1px solid ${typeStyle.border}`,
                          color: typeStyle.text,
                          borderRadius: "9999px",
                          padding: "0.2rem 0.6rem",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                        }}>
                          {pkg.type}
                        </span>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#FBBF24", fontSize: "0.8rem", fontWeight: 700 }}>
                          <Star size={12} fill="#FBBF24" /> 4.8
                        </div>
                      </div>

                      <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.5rem", color: "white", lineHeight: 1.4 }}>
                        {pkg.name}
                      </h3>

                      <div style={{ display: "flex", alignItems: "center", gap: "1rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", marginBottom: "1rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                          <Clock size={13} /> {pkg.duration_days} Days
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                          <Users size={13} /> Max {pkg.max_persons || 6}
                        </span>
                      </div>
                    </div>

                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.875rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ color: "#FF6B35", fontSize: "0.82rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        View Details <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* View all */}
        <div style={{ textAlign: "center" }}>
          <Link href="/packages" className="btn-secondary">
            Browse All Packages
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
