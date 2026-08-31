"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, MapPin, Hotel, Package, Bus, Star, ArrowRight, Play } from "lucide-react";
import { useRouter } from "next/navigation";

const tabs = [
  { id: "destinations", label: "Destinations", icon: MapPin },
  { id: "hotels", label: "Hotels", icon: Hotel },
  { id: "packages", label: "Packages", icon: Package },
  { id: "transport", label: "Transport", icon: Bus },
];

const popularSearches = ["Goa Beach", "Manali Mountains", "Rajasthan Heritage", "Kerala Backwaters", "Ladakh Adventure"];

export default function HeroSection() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("destinations");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const routes: Record<string, string> = {
      destinations: `/destinations?search=${encodeURIComponent(searchQuery)}`,
      hotels: `/hotels?destination=${encodeURIComponent(searchQuery)}`,
      packages: `/packages?search=${encodeURIComponent(searchQuery)}`,
      transport: `/transport?source=${encodeURIComponent(searchQuery)}`,
    };
    router.push(routes[activeTab]);
  };

  return (
    <section style={{
      position: "relative",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      overflow: "hidden",
      background: "linear-gradient(135deg, #050810 0%, #0A1628 40%, #0A1020 100%)",
    }}>
      {/* Animated background orbs */}
      <div style={{
        position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", top: "15%", left: "10%",
          width: "500px", height: "500px",
          background: "radial-gradient(circle, rgba(0,102,255,0.12) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: "pulse 8s ease-in-out infinite",
        }} />
        <div style={{
          position: "absolute", top: "50%", right: "5%",
          width: "400px", height: "400px",
          background: "radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: "pulse 10s ease-in-out infinite reverse",
        }} />
        <div style={{
          position: "absolute", bottom: "10%", left: "30%",
          width: "300px", height: "300px",
          background: "radial-gradient(circle, rgba(255,107,53,0.06) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: "pulse 12s ease-in-out infinite",
        }} />
        {/* Grid overlay */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
      </div>

      <div className="container-custom" style={{ position: "relative", zIndex: 1, paddingTop: "120px", paddingBottom: "80px" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", textAlign: "center" }}>
          {/* Badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            background: "rgba(0,102,255,0.1)",
            border: "1px solid rgba(0,102,255,0.2)",
            borderRadius: "9999px",
            padding: "0.4rem 1rem",
            marginBottom: "1.75rem",
            fontSize: "0.8rem",
            color: "#60A5FA",
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}>
            <Star size={12} fill="currentColor" />
            #1 Travel Platform in India
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: "clamp(2.5rem, 7vw, 5rem)",
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            marginBottom: "1.25rem",
          }}>
            Explore the World{" "}
            <span className="gradient-text">Your Way</span>
          </h1>

          <p style={{
            color: "rgba(255,255,255,0.55)",
            fontSize: "clamp(1rem, 2vw, 1.2rem)",
            lineHeight: 1.65,
            marginBottom: "2.5rem",
            maxWidth: "560px",
            margin: "0 auto 2.5rem",
          }}>
            Discover breathtaking destinations, book hotels, find perfect holiday packages, and plan every aspect of your journey — all in one place.
          </p>

          {/* Search box */}
          <div style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "1.25rem",
            padding: "1.25rem",
            backdropFilter: "blur(20px)",
            marginBottom: "1.5rem",
          }}>
            {/* Tabs */}
            <div style={{ display: "flex", gap: "0.375rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.4rem",
                    padding: "0.5rem 0.875rem",
                    borderRadius: "0.6rem",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    transition: "all 0.2s",
                    background: activeTab === id ? "#0066FF" : "rgba(255,255,255,0.05)",
                    color: activeTab === id ? "white" : "rgba(255,255,255,0.5)",
                  }}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>

            {/* Search input */}
            <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.75rem" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <Search size={17} style={{
                  position: "absolute", left: "1rem", top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255,255,255,0.35)",
                }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className="input"
                  style={{ paddingLeft: "2.75rem" }}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ whiteSpace: "nowrap" }}>
                Search
                <ArrowRight size={16} />
              </button>
            </form>
          </div>

          {/* Popular searches */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", justifyContent: "center" }}>
            <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.8rem" }}>Popular:</span>
            {popularSearches.map(term => (
              <button
                key={term}
                onClick={() => {
                  setSearchQuery(term);
                  router.push(`/destinations?search=${encodeURIComponent(term)}`);
                }}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "9999px",
                  padding: "0.3rem 0.75rem",
                  color: "rgba(255,255,255,0.55)",
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom CTA row */}
        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "1rem", marginTop: "3.5rem",
        }}>
          <Link href="/packages" className="btn-primary">
            Browse Packages
            <ArrowRight size={16} />
          </Link>
          <Link href="/destinations" className="btn-secondary">
            Explore Destinations
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.1); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
