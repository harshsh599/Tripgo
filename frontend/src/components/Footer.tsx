import Link from "next/link";
import { Plane, MapPin, Mail, Phone, Share2, Link as LinkIcon, Globe, Video } from "lucide-react";

const footerLinks = {
  Explore: [
    { label: "Destinations", href: "/destinations" },
    { label: "Hotels", href: "/hotels" },
    { label: "Packages", href: "/packages" },
    { label: "Transport", href: "/transport" },
  ],
  Packages: [
    { label: "Holiday Packages", href: "/packages?type=Holiday" },
    { label: "Honeymoon Packages", href: "/packages?type=Honeymoon" },
    { label: "Family Tours", href: "/packages?type=Family" },
    { label: "Adventure Tours", href: "/packages?type=Adventure" },
    { label: "Group Tours", href: "/packages?type=Group" },
  ],
  Company: [
    { label: "About Us", href: "#" },
    { label: "Contact", href: "#" },
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Refund Policy", href: "#" },
  ],
};

const socials = [
  { icon: Share2, href: "#", label: "Facebook" },
  { icon: LinkIcon, href: "#", label: "X (Twitter)" },
  { icon: Globe, href: "#", label: "Instagram" },
  { icon: Video, href: "#", label: "YouTube" },
];

export default function Footer() {
  return (
    <footer style={{
      background: "linear-gradient(to bottom, #0A0E1A, #050810)",
      borderTop: "1px solid rgba(255,255,255,0.06)",
      padding: "4rem 0 2rem",
    }}>
      <div className="container-custom">
        {/* Top */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "3rem",
          marginBottom: "3rem",
        }}>
          {/* Brand */}
          <div style={{ gridColumn: "span 1" }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none", marginBottom: "1rem" }}>
              <div style={{
                width: "36px", height: "36px",
                background: "linear-gradient(135deg, #0066FF, #00D4AA)",
                borderRadius: "10px",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Plane size={18} color="white" />
              </div>
              <span style={{ fontSize: "1.4rem", fontWeight: 800 }}>
                <span className="gradient-text">Trip</span>
                <span style={{ color: "white" }}>Go</span>
              </span>
            </Link>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "1.25rem" }}>
              Your comprehensive travel companion. Discover, plan, and book your perfect journey.
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  style={{
                    width: "36px", height: "36px",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "rgba(255,255,255,0.6)",
                    transition: "all 0.2s",
                    textDecoration: "none",
                  }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 style={{ color: "white", fontWeight: 700, marginBottom: "1rem", fontSize: "0.95rem" }}>{group}</h4>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      style={{
                        color: "rgba(255,255,255,0.5)",
                        textDecoration: "none",
                        fontSize: "0.875rem",
                        transition: "color 0.2s",
                      }}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 style={{ color: "white", fontWeight: 700, marginBottom: "1rem", fontSize: "0.95rem" }}>Contact</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <a href="mailto:support@tripgo.com" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", textDecoration: "none" }}>
                <Mail size={14} />
                support@tripgo.com
              </a>
              <a href="tel:+911800000000" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", textDecoration: "none" }}>
                <Phone size={14} />
                +91 1800 000 000
              </a>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", color: "rgba(255,255,255,0.5)", fontSize: "0.875rem" }}>
                <MapPin size={14} style={{ marginTop: "2px", flexShrink: 0 }} />
                123 Travel Street, Mumbai, India 400001
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          paddingTop: "1.5rem",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem",
        }}>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.8rem" }}>
            © {new Date().getFullYear()} Trip-Go. All rights reserved.
          </p>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.8rem" }}>
            Made with ❤️ for travelers worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
