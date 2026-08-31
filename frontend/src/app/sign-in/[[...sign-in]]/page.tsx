import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Plane, Compass, ShieldCheck, Star, ArrowLeft, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In — Trip-Go",
  description: "Sign in to your Trip-Go account to manage your bookings, save favorite destinations, and get exclusive travel discounts.",
};

const perks = [
  "Access 200+ handpicked holiday destinations",
  "Manage hotel, transport & tour bookings in one place",
  "Exclusive member-only discounts and secret deals",
  "24/7 dedicated traveler support",
];

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #050810 0%, #0A1124 50%, #050810 100%)",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background ambient glowing orbs */}
      <div style={{
        position: "absolute",
        top: "10%",
        left: "5%",
        width: "450px",
        height: "450px",
        background: "radial-gradient(circle, rgba(0,102,255,0.12) 0%, transparent 70%)",
        borderRadius: "50%",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        bottom: "10%",
        right: "5%",
        width: "400px",
        height: "400px",
        background: "radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)",
        borderRadius: "50%",
        pointerEvents: "none",
      }} />

      {/* Top Navigation Bar */}
      <header style={{
        padding: "1.5rem 2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 10,
      }}>
        <Link href="/" style={{
          display: "flex",
          alignItems: "center",
          gap: "0.625rem",
          textDecoration: "none",
        }}>
          <div style={{
            width: "38px",
            height: "38px",
            background: "linear-gradient(135deg, #0066FF, #00D4AA)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 16px rgba(0,102,255,0.35)",
          }}>
            <Plane size={20} color="white" />
          </div>
          <span style={{ fontSize: "1.35rem", fontWeight: 800 }}>
            <span className="gradient-text">Trip</span>
            <span style={{ color: "white" }}>Go</span>
          </span>
        </Link>

        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            color: "rgba(255,255,255,0.65)",
            textDecoration: "none",
            fontSize: "0.875rem",
            fontWeight: 500,
            padding: "0.5rem 1rem",
            borderRadius: "9999px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            transition: "all 0.2s",
          }}
        >
          <ArrowLeft size={15} /> Back to Home
        </Link>
      </header>

      {/* Main Container */}
      <main style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem 1.5rem 3rem",
        zIndex: 10,
      }}>
        <div style={{
          width: "100%",
          maxWidth: "980px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: "2.5rem",
          alignItems: "center",
        }}>
          {/* Left Hero Showcase */}
          <div style={{ padding: "1rem" }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "rgba(0,102,255,0.12)",
              border: "1px solid rgba(0,102,255,0.25)",
              borderRadius: "9999px",
              padding: "0.35rem 0.875rem",
              color: "#60A5FA",
              fontSize: "0.8rem",
              fontWeight: 700,
              marginBottom: "1.25rem",
            }}>
              <Compass size={14} />
              <span>TRAVEL SMART & EASY</span>
            </div>

            <h1 style={{
              color: "white",
              fontSize: "clamp(2rem, 3.5vw, 2.75rem)",
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              marginBottom: "1rem",
            }}>
              Welcome back to <br />
              <span className="gradient-text">your next journey.</span>
            </h1>

            <p style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "1rem",
              lineHeight: 1.65,
              marginBottom: "2rem",
              maxWidth: "420px",
            }}>
              Log in to manage your bookings, download tickets, track your trip status, and unlock special member rates.
            </p>

            {/* Perks List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem", marginBottom: "2rem" }}>
              {perks.map((perk, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                  <div style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    background: "rgba(0,212,170,0.15)",
                    border: "1px solid rgba(0,212,170,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <CheckCircle2 size={13} color="#00D4AA" />
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.875rem", fontWeight: 500 }}>
                    {perk}
                  </span>
                </div>
              ))}
            </div>

            {/* Trust badge */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.875rem 1.25rem",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "0.875rem",
              maxWidth: "380px",
            }}>
              <div style={{ display: "flex", gap: "0.15rem", color: "#FBBF24" }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
              </div>
              <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", fontWeight: 600 }}>
                Trusted by 50,000+ active travelers
              </span>
            </div>
          </div>

          {/* Right Clerk Form Card */}
          <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}>
            <SignIn
              appearance={{
                variables: {
                  colorPrimary: "#0066FF",
                  colorBackground: "#111827",
                  borderRadius: "0.75rem",
                },
                elements: {
                  rootBox: { width: "100%", maxWidth: "420px" },
                  card: {
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.6), 0 0 30px rgba(0,102,255,0.08)",
                    borderRadius: "1rem",
                    padding: "2rem",
                  },
                  headerTitle: { color: "white", fontSize: "1.35rem", fontWeight: 800 },
                  headerSubtitle: { color: "rgba(255,255,255,0.5)", fontSize: "0.875rem" },
                  socialButtonsBlockButton: {
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "white",
                    fontWeight: 600,
                  },
                  dividerLine: { background: "rgba(255,255,255,0.08)" },
                  dividerText: { color: "rgba(255,255,255,0.4)" },
                  formFieldLabel: { color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", fontWeight: 600 },
                  formFieldInput: {
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "white",
                  },
                  formButtonPrimary: {
                    background: "linear-gradient(135deg, #0066FF, #0047B3)",
                    fontWeight: 700,
                    boxShadow: "0 4px 14px rgba(0,102,255,0.4)",
                  },
                  footerActionLink: { color: "#60A5FA", fontWeight: 600 },
                  identityPreviewText: { color: "white" },
                  identityPreviewEditButton: { color: "#60A5FA" },
                },
              }}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: "center",
        padding: "1rem",
        color: "rgba(255,255,255,0.3)",
        fontSize: "0.78rem",
        zIndex: 10,
      }}>
        Trip-Go &copy; {new Date().getFullYear()} — Secure bookings protected by 256-bit encryption
      </footer>
    </div>
  );
}
