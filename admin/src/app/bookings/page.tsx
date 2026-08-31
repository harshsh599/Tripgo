"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { CheckCircle, AlertCircle, XCircle, Search, Eye, Trash2 } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  Confirmed: { icon: CheckCircle, color: "#34D399", bg: "rgba(0,212,170,0.1)" },
  Pending: { icon: AlertCircle, color: "#FBBF24", bg: "rgba(251,191,36,0.1)" },
  Cancelled: { icon: XCircle, color: "#F87171", bg: "rgba(239,68,68,0.1)" },
  Completed: { icon: CheckCircle, color: "#60A5FA", bg: "rgba(96,165,250,0.1)" },
};

export default function BookingsAdminPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchBookings = () => {
    setLoading(true);
    api.adminGetBookings()
      .then(res => {
        setBookings(res.bookings || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      router.push("/sign-in");
      return;
    }
    fetchBookings();
  }, [router]);

  const filtered = bookings.filter(b => {
    const matchSearch = !search || b.user_email.toLowerCase().includes(search.toLowerCase()) || b.id.includes(search);
    const matchStatus = filterStatus === "All" || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.updateBookingStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch (err: any) {
      alert(err.message || "Update failed.");
    } finally {
      setUpdating(null);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm("Delete this booking and its payment records?")) return;
    setUpdating(id);
    try {
      await api.deleteBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete booking.");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Bookings</h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>{bookings.length} total bookings</p>
        </div>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input type="text" placeholder="Search by email or booking ID..." value={search} onChange={e => setSearch(e.target.value)} className="input-admin" style={{ paddingLeft: "2.5rem" }} />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-admin" style={{ width: "auto" }}>
            {["All", "Pending", "Confirmed", "Cancelled", "Completed"].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead><tr><th>Booking ID</th><th>Customer</th><th>Type</th><th>Amount</th><th>Travel Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading bookings from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filtered.map(b => {
                  const sc = statusConfig[b.status] || statusConfig.Pending;
                  const StatusIcon = sc.icon;
                  return (
                    <tr key={b.id}>
                      <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.5)" }}>#{b.id.slice(0, 8)}</td>
                      <td style={{ color: "white" }}>{b.user_email}</td>
                      <td><span style={{ background: "rgba(0,102,255,0.08)", border: "1px solid rgba(0,102,255,0.12)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#60A5FA" }}>{b.booking_type}</span></td>
                      <td style={{ color: "white", fontWeight: 600 }}>₹{b.total_amount?.toLocaleString()}</td>
                      <td style={{ color: "rgba(255,255,255,0.45)" }}>{b.travel_date}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: sc.color, fontSize: "0.8rem", fontWeight: 600 }}>
                          <StatusIcon size={13} />{b.status}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <select
                            value={b.status}
                            onChange={e => updateStatus(b.id, e.target.value)}
                            disabled={updating === b.id}
                            className="input-admin"
                            style={{
                              background: "#111827",
                              border: "1px solid #1F2937",
                              borderRadius: "0.5rem",
                              padding: "0.35rem 0.75rem",
                              color: "#F9FAFB",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                              width: "auto"
                            }}
                          >
                            {["Pending", "Confirmed", "Cancelled", "Completed"].map(s => (
                              <option key={s} value={s} style={{ background: "#111827", color: "#F9FAFB" }}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleDeleteBooking(b.id)}
                            disabled={updating === b.id}
                            className="btn-admin-danger"
                            title="Delete booking"
                            style={{ padding: "0.35rem 0.6rem" }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
