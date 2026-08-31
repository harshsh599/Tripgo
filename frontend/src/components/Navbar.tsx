"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";
import { Menu, X, Plane, MapPin, Hotel, Package, Bus } from "lucide-react";

const navLinks = [
  { href: "/destinations", label: "Destinations", icon: MapPin },
  { href: "/hotels", label: "Hotels", icon: Hotel },
  { href: "/packages", label: "Packages", icon: Package },
  { href: "/transport", label: "Transport", icon: Bus },
];

export default function Navbar() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        transition: "all 0.3s ease",
        background: isScrolled
          ? "rgba(10, 14, 26, 0.95)"
          : "transparent",
        backdropFilter: isScrolled ? "blur(20px)" : "none",
        borderBottom: isScrolled
          ? "1px solid rgba(255,255,255,0.06)"
          : "1px solid transparent",
      }}
    >
      <div className="container-custom">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "70px" }}>
          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
            <div style={{
              width: "36px", height: "36px",
              background: "linear-gradient(135deg, #0066FF, #00D4AA)",
              borderRadius: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Plane size={18} color="white" />
            </div>
            <span style={{ fontSize: "1.4rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
              <span className="gradient-text">Trip</span>
              <span style={{ color: "white" }}>Go</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }} className="desktop-nav">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                style={{
                  display: "flex", alignItems: "center", gap: "0.4rem",
                  padding: "0.5rem 0.875rem",
                  borderRadius: "0.6rem",
                  textDecoration: "none",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                  transition: "all 0.2s",
                  color: pathname === href ? "white" : "rgba(255,255,255,0.65)",
                  background: pathname === href ? "rgba(0,102,255,0.15)" : "transparent",
                  border: pathname === href ? "1px solid rgba(0,102,255,0.25)" : "1px solid transparent",
                }}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right section */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {isSignedIn ? (
              <>
                <Link href="/bookings" className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}>
                  My Bookings
                </Link>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}>
                    Sign In
                  </button>
                </SignInButton>
                <Link href="/sign-up" className="btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
                  Get Started
                </Link>
              </>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: "none", background: "none", border: "none",
                color: "white", cursor: "pointer",
              }}
              className="mobile-menu-btn"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div style={{
            padding: "1rem 0 1.5rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}>
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  textDecoration: "none",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  color: pathname === href ? "white" : "rgba(255,255,255,0.65)",
                  background: pathname === href ? "rgba(0,102,255,0.12)" : "transparent",
                }}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
            {!isSignedIn && (
              <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
                <Link href="/sign-in" className="btn-secondary" style={{ flex: 1, justifyContent: "center", fontSize: "0.875rem" }}>Sign In</Link>
                <Link href="/sign-up" className="btn-primary" style={{ flex: 1, justifyContent: "center", fontSize: "0.875rem" }}>Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
