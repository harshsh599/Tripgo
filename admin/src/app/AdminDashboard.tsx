"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Users, BookOpen, CreditCard, MapPin, Hotel, Package, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const initialMetrics = {
  totalUsers: 0,
  totalBookings: 0,
  pendingBookings: 0,
  confirmedBookings: 0,
  totalRevenue: 0,
  totalDestinations: 0,
  totalHotels: 0,
  totalPackages: 0,
};

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string }> = {
  Confirmed: { icon: CheckCircle, color: "#34D399" },
  Pending: { icon: AlertCircle, color: "#FBBF24" },
  Cancelled: { icon: XCircle, color: "#F87171" },
  Completed: { icon: CheckCircle, color: "#60A5FA" },
};

export default function AdminDashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState(initialMetrics);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      router.push("/sign-in");
      return;
    }

    setLoading(true);
    api.getDashboard()
      .then(res => {
        if (res.metrics) setMetrics(res.metrics);
        setRecentBookings(res.recentBookings || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  const statCards = [
    { label: "Total Revenue", value: `₹${(metrics.totalRevenue / 100000).toFixed(1)}L`, icon: TrendingUp, color: "#00D4AA", change: "+12.5%" },
    { label: "Total Bookings", value: metrics.totalBookings.toLocaleString(), icon: BookOpen, color: "#0066FF", change: "+8.3%" },
    { label: "Total Users", value: metrics.totalUsers.toLocaleString(), icon: Users, color: "#FF6B35", change: "+15.2%" },
    { label: "Pending Bookings", value: metrics.pendingBookings.toString(), icon: Clock, color: "#FBBF24", change: "" },
    { label: "Destinations", value: metrics.totalDestinations.toString(), icon: MapPin, color: "#A78BFA", change: "" },
    { label: "Hotels Listed", value: metrics.totalHotels.toString(), icon: Hotel, color: "#F472B6", change: "" },
    { label: "Packages", value: metrics.totalPackages.toString(), icon: Package, color: "#34D399", change: "" },
    { label: "Confirmed", value: metrics.confirmedBookings.toLocaleString(), icon: CheckCircle, color: "#60A5FA", change: "" },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ color: "white", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Dashboard</h1>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
          Welcome back! Here's what's happening with Trip-Go today.
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {statCards.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="stat-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.875rem" }}>
              <div style={{ width: "38px", height: "38px", background: `${color}18`, border: `1px solid ${color}25`, borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={18} color={color} />
              </div>
              {change && (
                <span style={{ background: "rgba(0,212,170,0.1)", border: "1px solid rgba(0,212,170,0.15)", borderRadius: "9999px", padding: "0.15rem 0.5rem", color: "#34D399", fontSize: "0.7rem", fontWeight: 700 }}>
                  {change}
                </span>
              )}
            </div>
            <div style={{ color: "white", fontSize: "1.5rem", fontWeight: 800, lineHeight: 1, marginBottom: "0.25rem" }}>{value}</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Recent bookings */}
      <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #1F2937", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ color: "white", fontWeight: 700 }}>Recent Bookings</h2>
          <a href="/bookings" style={{ color: "#0066FF", fontSize: "0.8rem", textDecoration: "none", fontWeight: 600 }}>View All →</a>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map(b => {
                const sc = statusConfig[b.status] || statusConfig.Pending;
                const StatusIcon = sc.icon;
                return (
                  <tr key={b.id}>
                    <td style={{ color: "rgba(255,255,255,0.5)", fontFamily: "monospace" }}>#{b.id.slice(0, 8)}</td>
                    <td style={{ color: "white" }}>{b.user_email}</td>
                    <td>
                      <span style={{ background: "rgba(0,102,255,0.08)", border: "1px solid rgba(0,102,255,0.15)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#60A5FA" }}>
                        {b.booking_type}
                      </span>
                    </td>
                    <td style={{ color: "white", fontWeight: 600 }}>₹{b.total_amount?.toLocaleString()}</td>
                    <td style={{ color: "rgba(255,255,255,0.45)" }}>{b.created_at}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: sc.color, fontSize: "0.8rem", fontWeight: 600 }}>
                        <StatusIcon size={13} />{b.status}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
