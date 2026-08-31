"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, UserCog, MapPin, Hotel, Package, Bus, BookOpen, CreditCard, BarChart3, Plane, LogOut, ShieldCheck
} from "lucide-react";
import { api, authStorage } from "@/lib/api";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/users", label: "Customers", icon: Users },
  { href: "/admins", label: "Admin Users", icon: UserCog },
  { href: "/destinations", label: "Destinations", icon: MapPin },
  { href: "/hotels", label: "Hotels", icon: Hotel },
  { href: "/packages", label: "Packages", icon: Package },
  { href: "/transport", label: "Transport", icon: Bus },
  { href: "/bookings", label: "Bookings", icon: BookOpen },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    setAdmin(authStorage.getAdmin());
  }, []);

  return (
    <aside style={{
      width: "240px", minHeight: "100vh",
      background: "#0D1117",
      borderRight: "1px solid #1F2937",
      display: "flex", flexDirection: "column",
      position: "fixed", left: 0, top: 0, bottom: 0,
      zIndex: 40,
    }}>
      {/* Logo */}
      <div style={{ padding: "1.5rem 1.25rem", borderBottom: "1px solid #1F2937" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #0066FF, #00D4AA)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Plane size={16} color="white" />
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: "1rem", letterSpacing: "-0.02em" }}>Trip-Go</div>
            <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "1rem 0.875rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} className={`sidebar-link ${isActive ? "active" : ""}`}>
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: "1rem 1.25rem",
        borderTop: "1px solid #1F2937",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "8px",
            background: "rgba(0,102,255,0.15)",
            border: "1px solid rgba(0,102,255,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#60A5FA",
          }}>
            <ShieldCheck size={16} />
          </div>
          <div>
            <div style={{ color: "white", fontSize: "0.8rem", fontWeight: 700 }}>
              {admin?.id || "Admin"}
            </div>
            <div style={{ color: "#34D399", fontSize: "0.7rem", fontWeight: 500 }}>
              ● Authenticated
            </div>
          </div>
        </div>

        <button
          onClick={() => api.logout()}
          title="Sign Out"
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "6px",
            color: "#F87171",
            cursor: "pointer",
            padding: "0.4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
          }}
        >
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}
