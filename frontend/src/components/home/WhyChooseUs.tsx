"use client";

import { Shield, Zap, HeadphonesIcon, CreditCard, MapPin, Star } from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "200+ Destinations",
    description: "Discover hand-picked destinations across India and beyond, with detailed guides and travel tips.",
    color: "#0066FF",
  },
  {
    icon: Shield,
    title: "Secure Booking",
    description: "Your bookings and payments are protected with bank-grade encryption and secure gateways.",
    color: "#00D4AA",
  },
  {
    icon: Zap,
    title: "Instant Confirmation",
    description: "Get instant booking confirmations and e-tickets delivered straight to your inbox.",
    color: "#FF6B35",
  },
  {
    icon: CreditCard,
    title: "Flexible Payments",
    description: "Pay via UPI, credit/debit cards, net banking, or wallets — whichever suits you best.",
    color: "#FBBF24",
  },
  {
    icon: HeadphonesIcon,
    title: "24/7 Support",
    description: "Our travel experts are available round the clock to assist with your journey queries.",
    color: "#A78BFA",
  },
  {
    icon: Star,
    title: "Best Price Guarantee",
    description: "We compare hundreds of options to ensure you always get the most value for your money.",
    color: "#F472B6",
  },
];

export default function WhyChooseUs() {
  return (
    <section style={{ padding: "6rem 0", background: "linear-gradient(to bottom, #0A0E1A, #050810)" }}>
      <div className="container-custom">
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <Star size={16} color="#FBBF24" fill="#FBBF24" />
            <span style={{ color: "#FBBF24", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Why Trip-Go
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: "1rem" }}>
            Everything You Need to{" "}
            <span className="gradient-text">Travel Smart</span>
          </h2>
          <p className="section-subtitle" style={{ maxWidth: "520px", margin: "0 auto" }}>
            We've built Trip-Go to be your one-stop travel companion — from discovery to booking to landing safely.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "1.5rem",
        }}>
          {features.map(({ icon: Icon, title, description, color }) => (
            <div
              key={title}
              style={{
                padding: "1.75rem",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: "1rem",
                transition: "all 0.3s ease",
                cursor: "default",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = `${color}30`;
                (e.currentTarget as HTMLDivElement).style.background = `${color}08`;
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.05)";
                (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.02)";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              }}
            >
              <div style={{
                width: "48px", height: "48px",
                background: `${color}18`,
                border: `1px solid ${color}28`,
                borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: "1.25rem",
              }}>
                <Icon size={22} color={color} />
              </div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "white", marginBottom: "0.625rem" }}>
                {title}
              </h3>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", lineHeight: 1.65 }}>
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
