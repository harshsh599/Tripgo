"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, ShieldAlert, ArrowRight, Plane } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminSignIn() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter both Admin ID and Password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api.login({ username, password });
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Invalid Admin ID or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top, #0F172A, #050810)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1.5rem",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "420px",
        background: "#111827",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "1.25rem",
        padding: "2.5rem 2rem",
        boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{
            width: "48px",
            height: "48px",
            background: "linear-gradient(135deg, #0066FF, #00D4AA)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1rem",
            boxShadow: "0 8px 20px rgba(0,102,255,0.3)",
          }}>
            <Plane size={24} color="white" />
          </div>
          <h1 style={{ color: "white", fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Trip-Go <span style={{ color: "#0066FF" }}>Admin</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.85rem", marginTop: "0.35rem" }}>
            Enter your Admin ID and Password to continue
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: "0.625rem",
            padding: "0.75rem 1rem",
            marginBottom: "1.5rem",
            color: "#F87171",
            fontSize: "0.85rem",
          }}>
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label style={{
              display: "block",
              color: "rgba(255,255,255,0.7)",
              fontSize: "0.8rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}>
              Admin ID / Username
            </label>
            <div style={{ position: "relative" }}>
              <User
                size={16}
                style={{
                  position: "absolute",
                  left: "0.875rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255,255,255,0.35)",
                }}
              />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="input-admin"
                style={{
                  paddingLeft: "2.5rem",
                  paddingTop: "0.75rem",
                  paddingBottom: "0.75rem",
                  fontSize: "0.925rem",
                }}
              />
            </div>
          </div>

          <div>
            <label style={{
              display: "block",
              color: "rgba(255,255,255,0.7)",
              fontSize: "0.8rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "0.875rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255,255,255,0.35)",
                }}
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="input-admin"
                style={{
                  paddingLeft: "2.5rem",
                  paddingRight: "2.5rem",
                  paddingTop: "0.75rem",
                  paddingBottom: "0.75rem",
                  fontSize: "0.925rem",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.4)",
                  cursor: "pointer",
                  padding: "0.25rem",
                  display: "flex",
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-admin-primary"
            style={{
              width: "100%",
              justifyContent: "center",
              padding: "0.8rem 1rem",
              fontSize: "0.95rem",
              marginTop: "0.5rem",
              borderRadius: "0.625rem",
            }}
          >
            {loading ? "Verifying..." : "Sign In to Admin Panel"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div style={{
          marginTop: "1.75rem",
          paddingTop: "1.25rem",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          textAlign: "center",
          color: "rgba(255,255,255,0.35)",
          fontSize: "0.78rem",
        }}>
          Trip-Go Travel Portal &copy; {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
