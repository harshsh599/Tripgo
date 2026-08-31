"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { CreditCard, CheckCircle, AlertCircle, XCircle, Search, Trash2 } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string }> = {
  Paid: { icon: CheckCircle, color: "#34D399" },
  Pending: { icon: AlertCircle, color: "#FBBF24" },
  Failed: { icon: XCircle, color: "#F87171" },
  Refunded: { icon: XCircle, color: "#60A5FA" },
};

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchPayments = () => {
    setLoading(true);
    api.adminGetPayments()
      .then(res => {
        setPayments(res.payments || []);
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
    fetchPayments();
  }, [router]);

  const handleDeletePayment = async (id: string) => {
    if (!confirm("Delete this payment record?")) return;
    setDeleting(id);
    try {
      await api.deletePayment(id);
      setPayments(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete payment.");
    } finally {
      setDeleting(null);
    }
  };

  const filtered = payments.filter(p => {
    const matchSearch = !search || p.user_email?.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search);
    const matchStatus = filterStatus === "All" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = payments.filter(p => p.status === "Paid").reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Payments</h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
            Total Revenue: <strong style={{ color: "#34D399" }}>₹{totalRevenue.toLocaleString()}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input type="text" placeholder="Search by email or payment ID..." value={search} onChange={e => setSearch(e.target.value)} className="input-admin" style={{ paddingLeft: "2.5rem" }} />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-admin" style={{ width: "auto" }}>
            {["All", "Paid", "Pending", "Failed", "Refunded"].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead><tr><th>Payment ID</th><th>Customer</th><th>Amount</th><th>Method</th><th>Transaction ID</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading payments from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No payments found.
                  </td>
                </tr>
              ) : (
                filtered.map(p => {
                  const sc = statusConfig[p.status] || statusConfig.Pending;
                  const StatusIcon = sc.icon;
                  return (
                    <tr key={p.id}>
                      <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.5)" }}>#{p.id.slice(0, 8)}</td>
                      <td style={{ color: "white" }}>{p.user_email}</td>
                      <td style={{ color: "white", fontWeight: 700 }}>₹{Number(p.amount).toLocaleString()}</td>
                      <td style={{ color: "rgba(255,255,255,0.55)" }}>{p.payment_method}</td>
                      <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>{p.transaction_id || "—"}</td>
                      <td style={{ color: "rgba(255,255,255,0.4)" }}>{p.paid_at || "—"}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: sc.color, fontSize: "0.8rem", fontWeight: 600 }}>
                          <StatusIcon size={13} />{p.status}
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeletePayment(p.id)}
                          disabled={deleting === p.id}
                          className="btn-admin-danger"
                          title="Delete payment record"
                          style={{ padding: "0.35rem 0.6rem" }}
                        >
                          <Trash2 size={12} />
                        </button>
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
