"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  CreditCard,
  Users,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Search,
  FileSpreadsheet,
} from "lucide-react";
import { api, authStorage } from "@/lib/api";

const reportTypes = [
  { id: "bookings", label: "Bookings Report", icon: BarChart3, color: "#0066FF" },
  { id: "revenue", label: "Revenue Report", icon: TrendingUp, color: "#00D4AA" },
  { id: "users", label: "User Activity", icon: Users, color: "#FF6B35" },
];

export default function ReportsPage() {
  const router = useRouter();
  const [activeType, setActiveType] = useState("bookings");
  const [from, setFrom] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [to, setTo] = useState(new Date().toISOString().split("T")[0]);
  const [summary, setSummary] = useState<any>({});
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.adminGetReports(undefined, `type=${activeType}&from=${from}&to=${to}`);
      setSummary(res.summary || {});
      setItems(res.items || res.report || []);
    } catch (err: any) {
      console.error("Failed to load report:", err);
    } finally {
      setLoading(false);
    }
  }, [activeType, from, to]);

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      router.push("/sign-in");
      return;
    }
    fetchReport();
  }, [fetchReport, router]);

  const downloadCSV = () => {
    if (!items.length) {
      alert("No data available to export for the selected date range.");
      return;
    }

    let csvContent = "";

    if (activeType === "bookings") {
      const headers = ["Booking ID", "Customer Email", "Type", "Amount (INR)", "Status", "Travel Date", "Created At"];
      const rows = items.map(b => [
        `"${b.id}"`,
        `"${b.user_email || ""}"`,
        `"${b.booking_type || ""}"`,
        b.total_amount || 0,
        `"${b.status || ""}"`,
        `"${b.travel_date || ""}"`,
        `"${b.created_at || ""}"`,
      ]);
      csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    } else if (activeType === "revenue") {
      const headers = ["Payment ID", "Booking ID", "Type", "Customer Email", "Amount (INR)", "Method", "Transaction ID", "Paid At"];
      const rows = items.map(p => [
        `"${p.id}"`,
        `"${p.booking_id || ""}"`,
        `"${p.booking_type || ""}"`,
        `"${p.user_email || ""}"`,
        p.amount || 0,
        `"${p.payment_method || ""}"`,
        `"${p.transaction_id || ""}"`,
        `"${p.paid_at || ""}"`,
      ]);
      csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    } else if (activeType === "users") {
      const headers = ["User ID", "Clerk ID", "Name", "Email", "Phone", "Registered At"];
      const rows = items.map(u => [
        `"${u.id || ""}"`,
        `"${u.clerk_user_id || ""}"`,
        `"${u.name || ""}"`,
        `"${u.email || ""}"`,
        `"${u.phone || ""}"`,
        `"${u.created_at || ""}"`,
      ]);
      csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tripgo-${activeType}-report-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredItems = items.filter(item => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (item.user_email && item.user_email.toLowerCase().includes(q)) ||
      (item.email && item.email.toLowerCase().includes(q)) ||
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.id && item.id.toLowerCase().includes(q)) ||
      (item.booking_type && item.booking_type.toLowerCase().includes(q))
    );
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0A0E1A" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Analytics & Reports</h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.875rem" }}>
              Live real-time reporting, financial audits, and exportable datasets
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button onClick={fetchReport} disabled={loading} style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.5rem 1rem",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "0.6rem",
              color: "white",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button onClick={downloadCSV} className="btn-admin-primary">
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        {/* Report type selector tabs */}
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          {reportTypes.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              onClick={() => {
                setActiveType(id);
                setSearch("");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.65rem 1.25rem",
                borderRadius: "0.75rem",
                border: `1px solid ${activeType === id ? color : "rgba(255,255,255,0.08)"}`,
                background: activeType === id ? `${color}18` : "rgba(255,255,255,0.02)",
                color: activeType === id ? color : "rgba(255,255,255,0.6)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.875rem",
                transition: "all 0.2s",
              }}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* Date Filter & Search toolbar */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", background: "#111827", padding: "1rem 1.25rem", borderRadius: "1rem", border: "1px solid #1F2937" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Calendar size={15} color="rgba(255,255,255,0.4)" />
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.85rem" }}>From:</span>
            <input
              type="date"
              value={from}
              onChange={e => setFrom(e.target.value)}
              className="input-admin"
              style={{ width: "auto", padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.85rem" }}>To:</span>
            <input
              type="date"
              value={to}
              onChange={e => setTo(e.target.value)}
              className="input-admin"
              style={{ width: "auto", padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
            />
          </div>

          <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
            <Search size={14} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input
              type="text"
              placeholder="Search rows in report..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-admin"
              style={{ paddingLeft: "2.3rem", padding: "0.4rem 0.75rem 0.4rem 2.3rem", fontSize: "0.85rem" }}
            />
          </div>

          <button onClick={fetchReport} disabled={loading} className="btn-admin-primary" style={{ padding: "0.45rem 1rem" }}>
            {loading ? "Generating..." : "Apply Range"}
          </button>
        </div>

        {/* Live KPI Metric Cards */}
        {activeType === "bookings" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "Total Bookings", value: (summary.total ?? 0).toLocaleString(), color: "#0066FF" },
              { label: "Confirmed", value: (summary.confirmed ?? 0).toLocaleString(), color: "#34D399" },
              { label: "Pending", value: (summary.pending ?? 0).toLocaleString(), color: "#FBBF24" },
              { label: "Cancelled", value: (summary.cancelled ?? 0).toLocaleString(), color: "#F87171" },
              { label: "Completed", value: (summary.completed ?? 0).toLocaleString(), color: "#60A5FA" },
              { label: "Bookings Volume", value: `₹${Number(summary.revenue ?? 0).toLocaleString()}`, color: "#00D4AA" },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card">
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", marginBottom: "0.5rem" }}>{label}</div>
                <div style={{ color, fontSize: "1.6rem", fontWeight: 800 }}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {activeType === "revenue" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "Total Realized Revenue", value: `₹${Number(summary.total ?? 0).toLocaleString()}`, color: "#00D4AA" },
              { label: "Hotel Bookings", value: `₹${Number(summary.hotel ?? 0).toLocaleString()}`, color: "#0066FF" },
              { label: "Holiday Packages", value: `₹${Number(summary.package ?? 0).toLocaleString()}`, color: "#FF6B35" },
              { label: "Transport Schedules", value: `₹${Number(summary.transport ?? 0).toLocaleString()}`, color: "#FBBF24" },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card">
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", marginBottom: "0.5rem" }}>{label}</div>
                <div style={{ color: color || "white", fontSize: "1.6rem", fontWeight: 800 }}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {activeType === "users" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "All-Time Customers", value: (summary.total ?? 0).toLocaleString(), color: "#FF6B35" },
              { label: "Registered in Date Range", value: (summary.new_in_range ?? 0).toLocaleString(), color: "#0066FF" },
              { label: "New (Last 30 Days)", value: (summary.new_this_month ?? 0).toLocaleString(), color: "#00D4AA" },
              { label: "Active with Bookings", value: (summary.active ?? 0).toLocaleString(), color: "#34D399" },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card">
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", marginBottom: "0.5rem" }}>{label}</div>
                <div style={{ color: color || "white", fontSize: "1.6rem", fontWeight: 800 }}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed Records Data Table */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid #1F2937", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FileSpreadsheet size={16} color="#60A5FA" />
              <span style={{ color: "white", fontWeight: 700, fontSize: "0.95rem" }}>
                {activeType === "bookings" ? "Booking Transactions" : activeType === "revenue" ? "Settled Payments" : "Customer Roster"} ({filteredItems.length})
              </span>
            </div>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
              Showing {filteredItems.length} records between {from} and {to}
            </span>
          </div>

          <table className="data-table">
            {activeType === "bookings" && (
              <>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Travel Date</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        Loading report records...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        No bookings found in this range.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map(b => (
                      <tr key={b.id}>
                        <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.5)" }}>#{b.id.slice(0, 8)}</td>
                        <td style={{ color: "white", fontWeight: 500 }}>{b.user_email}</td>
                        <td>
                          <span style={{ background: "rgba(0,102,255,0.08)", border: "1px solid rgba(0,102,255,0.15)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#60A5FA" }}>
                            {b.booking_type}
                          </span>
                        </td>
                        <td style={{ color: "#34D399", fontWeight: 700 }}>₹{Number(b.total_amount).toLocaleString()}</td>
                        <td style={{ color: "rgba(255,255,255,0.6)" }}>{b.travel_date ? new Date(b.travel_date).toISOString().split("T")[0] : "—"}</td>
                        <td>
                          <span style={{
                            background: b.status === "Confirmed" ? "rgba(52,211,153,0.1)" : b.status === "Pending" ? "rgba(251,191,36,0.1)" : "rgba(239,68,68,0.1)",
                            color: b.status === "Confirmed" ? "#34D399" : b.status === "Pending" ? "#FBBF24" : "#F87171",
                            padding: "0.2rem 0.5rem",
                            borderRadius: "4px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                          }}>
                            {b.status}
                          </span>
                        </td>
                        <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                          {b.created_at ? new Date(b.created_at).toISOString().split("T")[0] : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}

            {activeType === "revenue" && (
              <>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Booking Type</th>
                    <th>Customer Email</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Transaction ID</th>
                    <th>Paid At</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        Loading revenue entries...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        No paid transactions found in this range.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.5)" }}>#{p.id.slice(0, 8)}</td>
                        <td>
                          <span style={{ background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.18)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#34D399" }}>
                            {p.booking_type}
                          </span>
                        </td>
                        <td style={{ color: "white" }}>{p.user_email}</td>
                        <td style={{ color: "#34D399", fontWeight: 700 }}>₹{Number(p.amount).toLocaleString()}</td>
                        <td style={{ color: "rgba(255,255,255,0.6)" }}>{p.payment_method}</td>
                        <td style={{ fontFamily: "monospace", color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>{p.transaction_id || "—"}</td>
                        <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                          {p.paid_at ? new Date(p.paid_at).toLocaleString() : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}

            {activeType === "users" && (
              <>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Registration Date</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        Loading customer roster...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                        No customers found in this date range.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map(u => (
                      <tr key={u.id || u.clerk_user_id}>
                        <td style={{ color: "white", fontWeight: 600 }}>{u.name || "Unnamed Customer"}</td>
                        <td style={{ color: "rgba(255,255,255,0.8)" }}>{u.email}</td>
                        <td style={{ color: "rgba(255,255,255,0.6)" }}>{u.phone || "—"}</td>
                        <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                          {u.created_at ? new Date(u.created_at).toLocaleString() : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}
          </table>
        </div>
      </main>
    </div>
  );
}
