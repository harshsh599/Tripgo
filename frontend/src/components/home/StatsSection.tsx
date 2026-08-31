import { Users, MapPin, Hotel, Star } from "lucide-react";

const stats = [
  { icon: Users, value: "50,000+", label: "Happy Travelers", color: "#0066FF" },
  { icon: MapPin, value: "200+", label: "Destinations", color: "#00D4AA" },
  { icon: Hotel, value: "1,500+", label: "Hotels Listed", color: "#FF6B35" },
  { icon: Star, value: "4.8/5", label: "Average Rating", color: "#FBBF24" },
];

export default function StatsSection() {
  return (
    <section style={{
      padding: "4rem 0",
      background: "linear-gradient(to bottom, #050810, #0A0E1A)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
    }}>
      <div className="container-custom">
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "1.5rem",
        }}>
          {stats.map(({ icon: Icon, value, label, color }) => (
            <div key={label} style={{
              textAlign: "center",
              padding: "2rem 1rem",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
              borderRadius: "1rem",
              transition: "all 0.3s",
            }}>
              <div style={{
                width: "48px", height: "48px",
                background: `${color}1A`,
                border: `1px solid ${color}30`,
                borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 1rem",
              }}>
                <Icon size={22} color={color} />
              </div>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "white", lineHeight: 1 }}>
                {value}
              </div>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.85rem", marginTop: "0.4rem" }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
