"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin, Star, ArrowRight, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";

const placeholderGradients = [
  "linear-gradient(135deg, #0066FF, #00D4AA)",
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #d97706, #f59e0b)",
  "linear-gradient(135deg, #059669, #0066FF)",
  "linear-gradient(135deg, #16a34a, #059669)",
  "linear-gradient(135deg, #dc2626, #7c3aed)",
];

export default function HotelsClient() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(35000);
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    let isMounted = true;
    api.getHotels()
      .then((res: any) => {
        if (isMounted && res.hotels) {
          setHotels(res.hotels);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const filtered = hotels.filter(h => {
    const destName = h.destination?.name || "";
    const matchSearch = !search ||
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      destName.toLowerCase().includes(search.toLowerCase());
    const matchPrice = Number(h.price_per_night) <= maxPrice;
    const matchRating = Number(h.star_rating || h.rating || 0) >= minRating;
    return matchSearch && matchPrice && matchRating;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "3.5rem 0 2.5rem", background: "linear-gradient(to bottom, #0A0E1A, #050810)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="container-custom" style={{ textAlign: "center" }}>
          <h1 className="section-title" style={{ marginBottom: "0.75rem" }}>
            Find Your Perfect <span className="gradient-text">Hotel</span>
          </h1>
          <p className="section-subtitle" style={{ marginBottom: "1.75rem" }}>
            Discover luxury & boutique stays across India's top destinations
          </p>
          <div style={{ maxWidth: "480px", margin: "0 auto", position: "relative" }}>
            <Search size={17} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input id="hotel-search" type="text" placeholder="Search by hotel or destination..." value={search} onChange={e => setSearch(e.target.value)} className="input" style={{ paddingLeft: "2.75rem" }} />
          </div>
        </div>
      </div>

      <div className="container-custom" style={{ padding: "2.5rem 1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "2rem" }}>
          {/* Filters sidebar */}
          <aside>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.25rem", position: "sticky", top: "90px" }}>
              <h3 style={{ color: "white", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <SlidersHorizontal size={16} color="#0066FF" /> Filters
              </h3>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "0.75rem" }}>
                  Max Price: ₹{maxPrice.toLocaleString()}/night
                </label>
                <input type="range" min="1000" max="35000" step="500" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "#0066FF" }} />
                <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.35)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
                  <span>₹1,000</span><span>₹35,000</span>
                </div>
              </div>

              <div>
                <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "0.75rem" }}>
                  Min Rating
                </label>
                {[0, 3, 4, 5].map(r => (
                  <button key={r} onClick={() => setMinRating(r)}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem",
                      border: `1px solid ${minRating === r ? "#0066FF" : "transparent"}`,
                      background: minRating === r ? "rgba(0,102,255,0.12)" : "transparent",
                      color: minRating === r ? "#60A5FA" : "rgba(255,255,255,0.55)",
                      cursor: "pointer", fontSize: "0.85rem", marginBottom: "0.25rem",
                    }}>
                    <Star size={13} fill={minRating === r ? "currentColor" : "none"} />
                    {r === 0 ? "All ratings" : `${r} Star${r > 1 ? "s" : ""}`}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Hotels grid */}
          <div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
              {filtered.length} hotel{filtered.length !== 1 ? "s" : ""} found
            </div>
            {loading ? (
              <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>Loading...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>
                No hotels found matching your filters.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {filtered.map((hotel, i) => {
                  const bgImage = (Array.isArray(hotel.images) && hotel.images[0]) || hotel.image_url;
                  return (
                    <Link key={hotel.id} href={`/hotels/${hotel.id}`} style={{ textDecoration: "none" }}>
                      <div className="card" style={{ display: "grid", gridTemplateColumns: "280px 1fr", cursor: "pointer", overflow: "hidden" }}>
                        <div style={{
                          height: "200px",
                          background: bgImage ? `url(${bgImage}) center/cover no-repeat` : placeholderGradients[i % placeholderGradients.length],
                          position: "relative"
                        }}>
                          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.6))" }} />
                          <div style={{ position: "absolute", top: "1rem", left: "1rem" }}>
                            <div style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", borderRadius: "9999px", padding: "0.25rem 0.625rem", color: "#FBBF24", fontSize: "0.8rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                              <Star size={11} fill="currentColor" /> {hotel.rating || 4.8}
                            </div>
                          </div>
                          <div style={{ position: "absolute", bottom: "1rem", left: "1rem", color: "#FBBF24", fontSize: "0.85rem" }}>
                            {"★".repeat(hotel.star_rating || 4)}
                          </div>
                        </div>
                        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                          <div>
                            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white", marginBottom: "0.375rem" }}>{hotel.name}</h2>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", marginBottom: "0.875rem" }}>
                              <MapPin size={12} /> {hotel.address || hotel.destination?.name || "India"}
                            </div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1rem" }}>
                              {(Array.isArray(hotel.amenities) ? hotel.amenities : []).slice(0, 4).map((a: string) => (
                                <span key={a} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.72rem", color: "rgba(255,255,255,0.5)" }}>
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div>
                              <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>₹{Number(hotel.price_per_night).toLocaleString()}</span>
                              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>/night</span>
                            </div>
                            <span className="btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
                              Book Now <ArrowRight size={14} />
                            </span>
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
      </div>
    </div>
  );
}
