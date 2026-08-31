"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import ImageUpload from "@/components/ImageUpload";
import { Plus, Trash2, Edit, MapPin, Search, X, Sparkles, Check, Globe } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const emptyForm = { name: "", category: "Beach", description: "", location: "", best_time: "", image_url: "" };

export default function DestinationsAdminPage() {
  const router = useRouter();
  const [dests, setDests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const loadDestinations = () => {
    setLoading(true);
    api.getDestinations()
      .then(res => {
        setDests(res.destinations || []);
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
    loadDestinations();
  }, [router]);

  const filtered = dests.filter(d => !search || d.name?.toLowerCase().includes(search.toLowerCase()) || d.location?.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    if (!form.name || !form.location) { alert("Name and location are required."); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        images: form.image_url ? [form.image_url] : [],
      };
      if (editId) {
        await api.updateDestination(editId, payload);
        setDests(prev => prev.map(d => d.id === editId ? { ...d, ...payload } : d));
      } else {
        const res = await api.createDestination(payload);
        const created = res.destination || { ...payload, id: Date.now().toString(), created_at: new Date().toISOString() };
        setDests(prev => [created, ...prev]);
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
      loadDestinations();
    } catch (err: any) {
      alert(err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this destination?")) return;
    try {
      await api.deleteDestination(id);
      setDests(prev => prev.filter(d => d.id !== id));
    } catch (err: any) {
      alert(err.message || "Delete failed.");
    }
  };

  const handleEdit = (d: any) => {
    setForm({
      name: d.name || "",
      category: d.category || "Beach",
      description: d.description || "",
      location: d.location || "",
      best_time: d.best_time || "",
      image_url: d.image_url || (Array.isArray(d.images) && d.images[0]) || "",
    });
    setEditId(d.id);
    setShowModal(true);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0A0E1A" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Destinations</h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.875rem" }}>{dests.length} tourist destinations catalogued</p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setForm(emptyForm);
              setShowModal(true);
            }}
            className="btn-admin-primary"
          >
            <Plus size={16} /> Add Destination
          </button>
        </div>

        <div style={{ position: "relative", maxWidth: "360px", marginBottom: "1.5rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input
            type="text"
            placeholder="Search destinations by name or state..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-admin"
            style={{ paddingLeft: "2.5rem" }}
          />
        </div>

        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Category</th><th>Location</th><th>Added</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading destinations from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No destinations found.
                  </td>
                </tr>
              ) : (
                filtered.map(d => (
                  <tr key={d.id}>
                    <td style={{ color: "white", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <MapPin size={14} color="#0066FF" /> {d.name}
                    </td>
                    <td><span style={{ background: "rgba(0,102,255,0.08)", border: "1px solid rgba(0,102,255,0.12)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#60A5FA" }}>{d.category}</span></td>
                    <td style={{ color: "rgba(255,255,255,0.5)" }}>{d.location}</td>
                    <td style={{ color: "rgba(255,255,255,0.4)" }}>{d.created_at ? new Date(d.created_at).toISOString().split("T")[0] : "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button onClick={() => handleEdit(d)} style={{ display: "flex", alignItems: "center", gap: "0.3rem", padding: "0.35rem 0.75rem", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "rgba(255,255,255,0.6)", fontSize: "0.78rem", cursor: "pointer" }}>
                          <Edit size={12} /> Edit
                        </button>
                        <button onClick={() => handleDelete(d.id)} className="btn-admin-danger">
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Enhanced Modern Modal with Scrollable Body */}
        {showModal && (
          <div
            className="admin-modal-backdrop"
            onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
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
                    <Globe size={18} />
                  </div>
                  <div>
                    <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.1rem" }}>
                      {editId ? "Edit Destination" : "Add New Destination"}
                    </h2>
                    <p style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "0.78rem" }}>
                      Configure location attributes, category tags, and media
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

              {/* Scrollable Modal Body */}
              <div className="admin-modal-body" style={{ maxHeight: "60vh", overflowY: "auto" }}>
                {/* 2-Column Row 1: Name & Category */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Destination Name <span style={{ color: "#F87171" }}>*</span>
                    </label>
                    <input
                      className="input-admin"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Goa, Manali, Ladakh"
                    />
                  </div>
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Category Tag <span style={{ color: "#F87171" }}>*</span>
                    </label>
                    <select
                      className="input-admin"
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    >
                      {["Beach", "Hill Station", "Heritage", "Cultural", "Adventure", "Religious"].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2-Column Row 2: Location & Best Time */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Location / State <span style={{ color: "#F87171" }}>*</span>
                    </label>
                    <input
                      className="input-admin"
                      value={form.location}
                      onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                      placeholder="e.g. Goa, India"
                    />
                  </div>
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Best Time to Visit
                    </label>
                    <input
                      className="input-admin"
                      value={form.best_time}
                      onChange={e => setForm(f => ({ ...f, best_time: e.target.value }))}
                      placeholder="e.g. October to March"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                    Destination Summary
                  </label>
                  <textarea
                    className="input-admin"
                    rows={3}
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Provide a compelling overview for travelers..."
                    style={{ resize: "vertical", minHeight: "75px" }}
                  />
                </div>

                {/* Media Image Component */}
                <ImageUpload
                  value={form.image_url}
                  onChange={(url) => setForm(f => ({ ...f, image_url: url }))}
                  folder="destinations"
                  label="Destination Cover Image"
                />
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
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-admin-primary"
                  style={{ padding: "0.55rem 1.5rem" }}
                >
                  {saving ? "Saving..." : editId ? "Update Destination" : "Create Destination"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
