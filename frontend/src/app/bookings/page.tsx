"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Hotel, Package, Bus, Clock, CheckCircle, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import Link from "next/link";

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string; border: string }> = {
  Confirmed: { icon: CheckCircle, color: "#34D399", bg: "rgba(0,212,170,0.1)", border: "rgba(0,212,170,0.2)" },
  Pending: { icon: AlertCircle, color: "#FBBF24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.2)" },
  Cancelled: { icon: XCircle, color: "#F87171", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)" },
  Completed: { icon: CheckCircle, color: "#60A5FA", bg: "rgba(96,165,250,0.1)", border: "rgba(96,165,250,0.2)" },
};

const typeIcons: Record<string, typeof Hotel> = { Hotel, Transport: Bus, Package };

export default function BookingsPage() {
  const { getToken, isSignedIn } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    getToken().then(token => {
      if (token) {
        api.getBookings(token)
          .then(res => {
            setBookings(res.bookings || []);
          })
          .catch(() => {})
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
  }, [isSignedIn]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(bookingId);
    try {
      const token = await getToken();
      await api.cancelBooking(bookingId, token!);
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "Cancelled" } : b));
    } catch (err: any) {
      alert(err.message || "Cancellation failed.");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <div className="container-custom" style={{ padding: "3rem 1.5rem" }}>
          <h1 style={{ color: "white", fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>My Bookings</h1>
          <p style={{ color: "rgba(255,255,255,0.45)", marginBottom: "2rem" }}>Track and manage all your travel bookings.</p>

          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>
              Loading your bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem 0" }}>
              <Package size={48} style={{ color: "rgba(255,255,255,0.2)", marginBottom: "1rem" }} />
              <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: "1.5rem" }}>No bookings yet. Start planning your trip!</p>
              <Link href="/packages" className="btn-primary">Browse Packages</Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {bookings.map(b => {
                const sc = statusConfig[b.status] || statusConfig.Pending;
                const StatusIcon = sc.icon;
                const TypeIcon = typeIcons[b.booking_type] || Package;
                const paymentInfo = Array.isArray(b.payments) && b.payments[0];

                return (
                  <div key={b.id} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.5rem", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "1.5rem", alignItems: "center" }}>
                    <div style={{
                      width: "60px",
                      height: "60px",
                      background: b.reference_image ? `url(${b.reference_image}) center/cover no-repeat` : "rgba(0,102,255,0.08)",
                      border: "1px solid rgba(0,102,255,0.15)",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}>
                      {!b.reference_image && <TypeIcon size={24} color="#0066FF" />}
                    </div>
                    <div>
                      <div style={{ color: "white", fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.25rem" }}>
                        {b.reference_name || `${b.booking_type} Reservation`}
                      </div>
                      {b.reference_sub && (
                        <div style={{ color: "#60A5FA", fontSize: "0.82rem", marginBottom: "0.35rem" }}>
                          {b.reference_sub}
                        </div>
                      )}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem" }}>
                        <span>📅 Travel: {b.travel_date ? new Date(b.travel_date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}</span>
                        <span>📋 Booked: {b.created_at ? new Date(b.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}</span>
                        <span>👥 {b.guests || 1} Guest(s)</span>
                        <span style={{ color: "white", fontWeight: 700 }}>💰 ₹{Number(b.total_amount)?.toLocaleString()}</span>
                      </div>
                      {paymentInfo && paymentInfo.transaction_id && (
                        <div style={{ color: "rgba(0,212,170,0.8)", fontSize: "0.75rem", marginTop: "0.35rem" }}>
                          ✓ Paid via {paymentInfo.payment_method || "Online"} (Ref: {paymentInfo.transaction_id})
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.75rem" }}>
                      <div style={{ background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: "9999px", padding: "0.3rem 0.875rem", color: sc.color, fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <StatusIcon size={13} />
                        {b.status}
                      </div>
                      {b.status === "Pending" && (
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <Link href={`/checkout?booking_id=${b.id}`} className="btn-primary" style={{ padding: "0.4rem 1rem", fontSize: "0.8rem" }}>
                            Pay Now
                          </Link>
                          <button onClick={() => handleCancel(b.id)} disabled={cancelling === b.id}
                            style={{ padding: "0.4rem 1rem", fontSize: "0.8rem", background: "none", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", color: "#F87171", cursor: "pointer" }}>
                            {cancelling === b.id ? "Cancelling..." : "Cancel"}
                          </button>
                        </div>
                      )}
                      {b.status === "Confirmed" && (
                        <button onClick={() => handleCancel(b.id)} disabled={cancelling === b.id}
                          style={{ padding: "0.4rem 1rem", fontSize: "0.8rem", background: "none", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", color: "#F87171", cursor: "pointer" }}>
                          {cancelling === b.id ? "Cancelling..." : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
