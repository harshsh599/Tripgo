"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Package, Clock, Star, ArrowRight, GitCompare } from "lucide-react";
import { api } from "@/lib/api";

const types = ["All", "Holiday", "Honeymoon", "Family", "Adventure", "Group"];

const typeColors: Record<string, { bg: string; text: string; border: string }> = {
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

export default function PackagesClient() {
  const searchParams = useSearchParams();
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState(searchParams.get("type") || "All");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"price" | "rating" | "duration">("rating");

  useEffect(() => {
    let isMounted = true;
    const typeParam = activeType !== "All" ? `type=${activeType}` : "";
    api.getPackages(typeParam)
      .then((res: any) => {
        if (isMounted && res.packages) {
          setPackages(res.packages);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [activeType]);

  const filtered = [...packages]
    .filter(p => activeType === "All" || p.type === activeType)
    .sort((a, b) => {
      if (sortBy === "price") return Number(a.price) - Number(b.price);
      if (sortBy === "duration") return Number(a.duration_days) - Number(b.duration_days);
      return 0;
    });

  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      setCompareIds(prev => prev.filter(i => i !== id));
    } else if (compareIds.length < 3) {
      setCompareIds(prev => [...prev, id]);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "3.5rem 0 2.5rem", background: "linear-gradient(to bottom, #0A0E1A, #050810)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="container-custom" style={{ textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
            <Package size={16} color="#FF6B35" />
            <span style={{ color: "#FF6B35", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>Travel Packages</span>
          </div>
          <h1 className="section-title" style={{ marginBottom: "1rem" }}>
            Curated <span className="gradient-text-orange">Holiday Packages</span>
          </h1>
          <p className="section-subtitle" style={{ maxWidth: "480px", margin: "0 auto" }}>
            Handpicked packages for every type of traveler — fully planned and ready to book.
          </p>
        </div>
      </div>

      <div className="container-custom" style={{ padding: "2.5rem 1.5rem" }}>
        {/* Filter bar */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {types.map(t => (
              <button key={t} onClick={() => setActiveType(t)} style={{
                padding: "0.45rem 1.1rem", borderRadius: "9999px", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
                border: `1px solid ${activeType === t ? "#FF6B35" : "rgba(255,255,255,0.1)"}`,
                background: activeType === t ? "rgba(255,107,53,0.12)" : "rgba(255,255,255,0.03)",
                color: activeType === t ? "#FB923C" : "rgba(255,255,255,0.6)",
              }}>{t}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>Sort by:</span>
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="input" style={{ width: "auto", padding: "0.4rem 0.75rem" }}>
              <option value="rating">Featured</option>
              <option value="price">Price</option>
              <option value="duration">Duration</option>
            </select>
            {compareIds.length > 0 && (
              <Link href={`/packages/compare?ids=${compareIds.join(",")}`} className="btn-primary" style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}>
                <GitCompare size={14} /> Compare ({compareIds.length})
              </Link>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>
            No packages found in this category.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
            {filtered.map((pkg, i) => {
              const tc = typeColors[pkg.type] || typeColors.Holiday;
              const isComparing = compareIds.includes(pkg.id);
              const bgImage = (Array.isArray(pkg.images) && pkg.images[0]) || pkg.image_url;
              const destName = pkg.destination?.name || "India";
              return (
                <div key={pkg.id} className="card" style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column" }}>
                  {/* Compare checkbox */}
                  <button onClick={() => toggleCompare(pkg.id)} style={{
                    position: "absolute", top: "0.875rem", right: "0.875rem", zIndex: 10,
                    background: isComparing ? "#0066FF" : "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)",
                    border: `1px solid ${isComparing ? "#0066FF" : "rgba(255,255,255,0.2)"}`,
                    borderRadius: "6px", color: "white", fontSize: "0.7rem", fontWeight: 700,
                    padding: "0.25rem 0.5rem", cursor: "pointer",
                  }}>
                    {isComparing ? "✓ Compare" : "+ Compare"}
                  </button>

                  <div style={{
                    height: "180px",
                    background: bgImage ? `url(${bgImage}) center/cover no-repeat` : gradients[i % gradients.length],
                    position: "relative",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "1rem"
                  }}>
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.6))" }} />
                    <div style={{ position: "relative", display: "flex", justifyContent: "space-between", width: "100%", alignItems: "flex-end" }}>
                      <span style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "9999px", padding: "0.2rem 0.6rem", color: "white", fontSize: "0.7rem", fontWeight: 700 }}>
                        {pkg.duration_days} Days
                      </span>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.65rem" }}>from</div>
                        <div style={{ color: "white", fontWeight: 800, fontSize: "1.2rem", lineHeight: 1 }}>₹{Number(pkg.price).toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <span style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text, borderRadius: "9999px", padding: "0.2rem 0.6rem", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>{pkg.type}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#FBBF24", fontSize: "0.8rem" }}>
                          <Star size={12} fill="#FBBF24" />
                          <span style={{ color: "white", fontWeight: 600 }}>4.8</span>
                        </div>
                      </div>
                      <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "white", marginBottom: "0.5rem" }}>{pkg.name}</h2>
                      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", marginBottom: "0.875rem" }}>📍 {destName}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
                        {(Array.isArray(pkg.includes) ? pkg.includes : []).slice(0, 3).map((item: string) => (
                          <span key={item} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.7rem", color: "rgba(255,255,255,0.5)" }}>
                            ✓ {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginTop: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <Link href={`/checkout?booking_type=Package&reference_id=${pkg.id}&amount=${pkg.price}`} className="btn-primary" style={{ padding: "0.45rem 1rem", fontSize: "0.82rem", textDecoration: "none" }}>
                        Book Tour
                      </Link>
                      <span style={{ color: "#0066FF", fontSize: "0.82rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        View Details <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
