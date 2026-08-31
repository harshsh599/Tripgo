import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    location: "Mumbai",
    avatar: "PS",
    avatarColor: "#0066FF",
    rating: 5,
    text: "Trip-Go made our Goa trip absolutely perfect! The booking was seamless and the hotel they suggested was breathtaking. Will definitely book again.",
    package: "Goa Beach Package",
  },
  {
    name: "Rahul & Neha Gupta",
    location: "Delhi",
    avatar: "RN",
    avatarColor: "#ec4899",
    rating: 5,
    text: "Our Kerala honeymoon was magical thanks to Trip-Go. Every detail was taken care of — from the houseboat to the spa. Couldn't have asked for more.",
    package: "Kerala Honeymoon Escape",
  },
  {
    name: "Vikram Patel",
    location: "Ahmedabad",
    avatar: "VP",
    avatarColor: "#00D4AA",
    rating: 5,
    text: "The Manali adventure trek was a life-changing experience. The team at Trip-Go was incredibly responsive and everything was organized to perfection.",
    package: "Himalayan Adventure Trek",
  },
];

export default function TestimonialsSection() {
  return (
    <section style={{ padding: "6rem 0", background: "#0A0E1A" }}>
      <div className="container-custom">
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <Star size={16} color="#FBBF24" fill="#FBBF24" />
            <span style={{ color: "#FBBF24", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Testimonials
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: "1rem" }}>
            Loved by <span className="gradient-text">50,000+ Travelers</span>
          </h2>
          <p className="section-subtitle" style={{ maxWidth: "480px", margin: "0 auto" }}>
            Real stories from real travelers who trusted Trip-Go for their journeys.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1.5rem",
        }}>
          {testimonials.map((t) => (
            <div
              key={t.name}
              style={{
                padding: "1.75rem",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "1rem",
                position: "relative",
                transition: "all 0.3s",
              }}
            >
              <Quote
                size={32}
                style={{
                  position: "absolute", top: "1.25rem", right: "1.25rem",
                  color: "rgba(255,255,255,0.04)",
                }}
              />

              {/* Stars */}
              <div style={{ display: "flex", gap: "0.2rem", marginBottom: "1rem" }}>
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={14} color="#FBBF24" fill="#FBBF24" />
                ))}
              </div>

              <p style={{
                color: "rgba(255,255,255,0.65)",
                fontSize: "0.925rem",
                lineHeight: 1.7,
                marginBottom: "1.5rem",
                fontStyle: "italic",
              }}>
                "{t.text}"
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{
                  width: "42px", height: "42px",
                  background: t.avatarColor,
                  borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                }}>
                  {t.avatar}
                </div>
                <div>
                  <div style={{ color: "white", fontWeight: 600, fontSize: "0.9rem" }}>{t.name}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>
                    {t.location} · {t.package}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
