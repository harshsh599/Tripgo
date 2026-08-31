"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

const categories = ["All", "Beach", "Hill Station", "Heritage", "Cultural", "Adventure", "Religious"];

const placeholderGradients = [
  "linear-gradient(135deg, #0066FF, #00D4AA)",
  "linear-gradient(135deg, #7c3aed, #0066FF)",
  "linear-gradient(135deg, #d97706, #dc2626)",
  "linear-gradient(135deg, #059669, #0066FF)",
  "linear-gradient(135deg, #dc2626, #7c3aed)",
  "linear-gradient(135deg, #0066FF, #06b6d4)",
  "linear-gradient(135deg, #ec4899, #f43f5e)",
  "linear-gradient(135deg, #16a34a, #059669)",
];

export default function DestinationsClient() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    let isMounted = true;
    const catQuery = activeCategory !== "All" ? `category=${activeCategory}` : "";
    api.getDestinations(catQuery)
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
  }, [activeCategory]);

  const filtered = destinations.filter(d => {
    const matchSearch = !search ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.location && d.location.toLowerCase().includes(search.toLowerCase()));
    return matchSearch;
  });

  return (
    <div>
      {/* Hero */}
      <div style={{
        padding: "4rem 0 3rem",
        background: "linear-gradient(to bottom, #0A0E1A, #050810)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}>
        <div className="container-custom" style={{ textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <MapPin size={16} color="#0066FF" />
            <span style={{ color: "#0066FF", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Explore India
            </span>
          </div>
          <h1 className="section-title" style={{ marginBottom: "0.75rem" }}>
            Discover Top <span className="gradient-text">Destinations</span>
          </h1>
          <p className="section-subtitle" style={{ marginBottom: "2rem" }}>
            Find your next unforgettable adventure across the subcontinent
          </p>

          {/* Search */}
          <div style={{ maxWidth: "480px", margin: "0 auto", position: "relative" }}>
            <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.4)" }} />
            <input
              type="text"
              placeholder="Search destinations by name or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input"
              style={{ paddingLeft: "2.75rem", fontSize: "1rem", padding: "0.9rem 1rem 0.9rem 2.75rem" }}
              id="destination-search"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container-custom" style={{ padding: "2.5rem 1.5rem" }}>
        {/* Category filter */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "2rem" }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "0.45rem 1.1rem",
                borderRadius: "9999px",
                border: `1px solid ${activeCategory === cat ? "#0066FF" : "rgba(255,255,255,0.1)"}`,
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 600,
                transition: "all 0.2s",
                background: activeCategory === cat ? "rgba(0,102,255,0.15)" : "rgba(255,255,255,0.03)",
                color: activeCategory === cat ? "#60A5FA" : "rgba(255,255,255,0.6)",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>
            <MapPin size={48} style={{ marginBottom: "1rem", opacity: 0.3 }} />
            <p style={{ fontSize: "1.1rem" }}>No destinations found.</p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "1.5rem",
          }}>
            {filtered.map((dest, i) => {
              const bgImage = (Array.isArray(dest.images) && dest.images[0]) || dest.image_url;
              return (
                <Link key={dest.id} href={`/destinations/${dest.id}`} style={{ textDecoration: "none" }}>
                  <div className="card" style={{ cursor: "pointer", height: "100%", display: "flex", flexDirection: "column" }}>
                    <div style={{
                      height: "180px",
                      background: bgImage ? `url(${bgImage}) center/cover no-repeat` : placeholderGradients[i % placeholderGradients.length],
                      position: "relative",
                      display: "flex", alignItems: "flex-end", padding: "1rem",
                    }}>
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7))" }} />
                      <span style={{
                        position: "relative",
                        background: "rgba(0,0,0,0.5)",
                        backdropFilter: "blur(8px)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "9999px",
                        padding: "0.25rem 0.625rem",
                        color: "white",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}>
                        {dest.category}
                      </span>
                    </div>
                    <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>{dest.name}</h2>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", marginBottom: "0.625rem" }}>
                          <MapPin size={11} />{dest.location}
                        </div>
                        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", lineHeight: 1.6 }}>{dest.description}</p>
                      </div>
                      <div style={{ marginTop: "1rem", display: "flex", alignItems: "center", gap: "0.35rem", color: "#0066FF", fontSize: "0.85rem", fontWeight: 600 }}>
                        Explore <ArrowRight size={13} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
