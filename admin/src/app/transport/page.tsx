"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Bus, Plane, Train, Car, Plus, Trash2, Edit, Search, Clock, ArrowRight, X } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const transportTypes = [
  { type: "Bus", icon: Bus, color: "#0066FF" },
  { type: "Flight", icon: Plane, color: "#00D4AA" },
  { type: "Train", icon: Train, color: "#FF6B35" },
  { type: "Taxi", icon: Car, color: "#A78BFA" },
];

const emptyForm = {
  type: "Bus",
  source: "",
  destination: "",
  operator: "",
  departure_time: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
  arrival_time: new Date(Date.now() + 86400000 + 4 * 3600000).toISOString().slice(0, 16),
  price: 1500,
  seats_available: 30,
};

export default function AdminTransportPage() {
  const router = useRouter();
  const [transport, setTransport] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [saving, setSaving] = useState(false);

  const fetchTransport = () => {
    setLoading(true);
    api.getTransport()
      .then(res => {
        setTransport(res.transport || []);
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
    fetchTransport();
  }, [router]);

  const filtered = transport.filter(t => {
    const matchSearch = !search ||
      t.source?.toLowerCase().includes(search.toLowerCase()) ||
      t.destination?.toLowerCase().includes(search.toLowerCase()) ||
      t.operator?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || t.type === filterType;
    return matchSearch && matchType;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.source || !form.destination || !form.price) {
      alert("Source, Destination, and Price are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        type: form.type,
        source: form.source,
        destination: form.destination,
        operator: form.operator,
        departure_time: new Date(form.departure_time).toISOString(),
        arrival_time: new Date(form.arrival_time).toISOString(),
        price: Number(form.price),
        seats_available: Number(form.seats_available),
      };

      if (editId) {
        await api.updateTransport(editId, payload);
        setTransport(prev => prev.map(t => t.id === editId ? { ...t, ...payload } : t));
      } else {
        const res = await api.createTransport(payload);
        setTransport(prev => [res.transport || { ...payload, id: `t_${Date.now()}` }, ...prev]);
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
      fetchTransport();
    } catch (err: any) {
      alert(err.message || "Failed to save transport.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: any) => {
    setEditId(item.id);
    setForm({
      type: item.type || "Bus",
      source: item.source || "",
      destination: item.destination || "",
      operator: item.operator || "",
      departure_time: item.departure_time ? new Date(item.departure_time).toISOString().slice(0, 16) : emptyForm.departure_time,
      arrival_time: item.arrival_time ? new Date(item.arrival_time).toISOString().slice(0, 16) : emptyForm.arrival_time,
      price: Number(item.price) || 1500,
      seats_available: Number(item.seats_available) || 30,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transport option?")) return;
    try {
      await api.deleteTransport(id);
      setTransport(prev => prev.filter(t => t.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete transport.");
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem", minHeight: "100vh" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Transport Schedules</h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
              {transport.length} active routes and transport services
            </p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setForm(emptyForm);
              setShowModal(true);
            }}
            className="btn-admin-primary"
          >
            <Plus size={16} /> Add Schedule
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
            <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input
              type="text"
              placeholder="Search by city or operator..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-admin"
              style={{ paddingLeft: "2.5rem" }}
            />
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input-admin" style={{ width: "auto" }}>
            <option value="All">All Types</option>
            <option value="Bus">Buses</option>
            <option value="Flight">Flights</option>
            <option value="Train">Trains</option>
            <option value="Taxi">Taxis / Cabs</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Type & Operator</th>
                <th>Route</th>
                <th>Departure - Arrival</th>
                <th>Seats</th>
                <th>Fare</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading transport routes from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No transport routes found.
                  </td>
                </tr>
              ) : (
                filtered.map(t => {
                  const conf = transportTypes.find(c => c.type === t.type) || transportTypes[0];
                  const TypeIcon = conf.icon;
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <div style={{ width: "28px", height: "28px", borderRadius: "6px", background: `${conf.color}15`, border: `1px solid ${conf.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <TypeIcon size={14} color={conf.color} />
                          </div>
                          <div>
                            <div style={{ color: "white", fontWeight: 600, fontSize: "0.875rem" }}>{t.operator || t.type}</div>
                            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem" }}>{t.type}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "white", fontWeight: 500, fontSize: "0.875rem" }}>
                          <span>{t.source}</span>
                          <ArrowRight size={12} color="rgba(255,255,255,0.4)" />
                          <span>{t.destination}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem" }}>
                          {t.departure_time ? `${new Date(t.departure_time).toISOString().slice(11, 16)}` : "—"}
                          {" → "}
                          {t.arrival_time ? `${new Date(t.arrival_time).toISOString().slice(11, 16)}` : "—"}
                        </div>
                      </td>
                      <td>
                        <span style={{
                          background: t.seats_available > 10 ? "rgba(0,212,170,0.1)" : "rgba(251,191,36,0.1)",
                          color: t.seats_available > 10 ? "#34D399" : "#FBBF24",
                          borderRadius: "4px",
                          padding: "0.2rem 0.5rem",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                        }}>
                          {t.seats_available} seats
                        </span>
                      </td>
                      <td style={{ color: "#34D399", fontWeight: 700 }}>
                        ₹{Number(t.price).toLocaleString()}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                          <button
                            onClick={() => handleEdit(t)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.3rem",
                              padding: "0.35rem 0.75rem",
                              background: "rgba(255,255,255,0.04)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: "0.5rem",
                              color: "rgba(255,255,255,0.75)",
                              fontSize: "0.78rem",
                              cursor: "pointer",
                            }}
                          >
                            <Edit size={12} /> Edit
                          </button>
                          <button onClick={() => handleDelete(t.id)} className="btn-admin-danger">
                            <Trash2 size={12} /> Delete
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

        {/* Enhanced Modern Transport Modal with Scrollable Body */}
        {showModal && (
          <div
            className="admin-modal-backdrop"
            onClick={e => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="admin-modal-container">
              {/* Sticky Modal Header */}
              <div className="admin-modal-header">
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: "rgba(0, 102, 255, 0.15)",
                      border: "1px solid rgba(0, 102, 255, 0.25)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#60A5FA",
                    }}
                  >
                    <Bus size={18} />
                  </div>
                  <div>
                    <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.1rem" }}>
                      {editId ? "Edit Transport Schedule" : "Add Transport Schedule"}
                    </h2>
                    <p style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "0.78rem" }}>
                      Configure flight, train, bus, or taxi connections & seats
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "0.5rem",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "rgba(255, 255, 255, 0.6)",
                    cursor: "pointer",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
                {/* Scrollable Modal Body */}
                <div className="admin-modal-body" style={{ maxHeight: "60vh", overflowY: "auto" }}>
                  {/* Row 1: Transport Type & Operator */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Transport Category <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <select
                        value={form.type}
                        onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                        className="input-admin"
                      >
                        <option value="Bus">Bus</option>
                        <option value="Flight">Flight</option>
                        <option value="Train">Train</option>
                        <option value="Taxi">Taxi / Cab</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Operator / Vehicle Service
                      </label>
                      <input
                        value={form.operator}
                        onChange={e => setForm(f => ({ ...f, operator: e.target.value }))}
                        placeholder="e.g. IndiGo 6E-241 / ZingBus Multi-Axle"
                        className="input-admin"
                      />
                    </div>
                  </div>

                  {/* Row 2: Source & Destination */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Origin (Source) <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        required
                        value={form.source}
                        onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                        placeholder="e.g. Mumbai (BOM)"
                        className="input-admin"
                      />
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Destination <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        required
                        value={form.destination}
                        onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
                        placeholder="e.g. Goa (GOI)"
                        className="input-admin"
                      />
                    </div>
                  </div>

                  {/* Row 3: Departure & Arrival times */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Departure Time
                      </label>
                      <input
                        type="datetime-local"
                        value={form.departure_time}
                        onChange={e => setForm(f => ({ ...f, departure_time: e.target.value }))}
                        className="input-admin"
                      />
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Arrival Time
                      </label>
                      <input
                        type="datetime-local"
                        value={form.arrival_time}
                        onChange={e => setForm(f => ({ ...f, arrival_time: e.target.value }))}
                        className="input-admin"
                      />
                    </div>
                  </div>

                  {/* Row 4: Ticket Price & Seats Available */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Fare / Ticket Price (₹) <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        type="number"
                        required
                        value={form.price}
                        onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                        className="input-admin"
                      />
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Seats Available <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={form.seats_available}
                        onChange={e => setForm(f => ({ ...f, seats_available: Number(e.target.value) }))}
                        className="input-admin"
                      />
                    </div>
                  </div>
                </div>

                {/* Sticky Modal Footer */}
                <div className="admin-modal-footer">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      padding: "0.55rem 1.25rem",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "0.625rem",
                      color: "rgba(255, 255, 255, 0.7)",
                      cursor: "pointer",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-admin-primary"
                    style={{ padding: "0.55rem 1.5rem" }}
                  >
                    {saving ? "Saving..." : editId ? "Update Schedule" : "Create Schedule"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
