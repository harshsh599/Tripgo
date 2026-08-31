"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import ImageUpload from "@/components/ImageUpload";
import { Package as PackageIcon, Plus, Trash2, Edit, Search, Clock, MapPin, X, Check } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const packageTypes = ["Holiday", "Honeymoon", "Family", "Adventure", "Group"];

const emptyForm = {
  name: "",
  type: "Holiday",
  destination_id: "",
  price: 15000,
  duration_days: 4,
  max_persons: 6,
  is_featured: false,
  image_url: "",
  includes: "Hotel Stay, Daily Breakfast, Airport Transfers, Sightseeing",
};

export default function AdminPackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchPackages = () => {
    setLoading(true);
    api.getPackages()
      .then(res => {
        setPackages((res.packages || []).map((p: any) => ({
          ...p,
          destination_name: p.destination?.name || "Unassigned",
        })));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const fetchDestinations = () => {
    api.getDestinations().then(res => {
      setDestinations(res.destinations || []);
    }).catch(() => {});
  };

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      router.push("/sign-in");
      return;
    }
    fetchPackages();
    fetchDestinations();
  }, [router]);

  const filtered = packages.filter(p =>
    !search ||
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.type?.toLowerCase().includes(search.toLowerCase()) ||
    p.destination_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      alert("Package name and price are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        type: form.type,
        destination_id: form.destination_id || (destinations[0]?.id || "00000000-0000-0000-0000-000000000000"),
        price: Number(form.price),
        duration_days: Number(form.duration_days),
        max_persons: Number(form.max_persons),
        is_featured: Boolean(form.is_featured),
        image_url: form.image_url,
        images: form.image_url ? [form.image_url] : [],
        includes: typeof form.includes === "string" ? form.includes.split(",").map(s => s.trim()).filter(Boolean) : form.includes,
      };

      if (editId) {
        await api.updatePackage(editId, payload);
        const destName = destinations.find(d => d.id === payload.destination_id)?.name || "Assigned";
        setPackages(prev => prev.map(p => p.id === editId ? { ...p, ...payload, destination_name: destName } : p));
      } else {
        const res = await api.createPackage(payload);
        const destName = destinations.find(d => d.id === payload.destination_id)?.name || "Assigned";
        setPackages(prev => [
          { ...(res.package || payload), id: res.package?.id || `pkg_${Date.now()}`, destination_name: destName },
          ...prev,
        ]);
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
      fetchPackages();
    } catch (err: any) {
      alert(err.message || "Failed to save package.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (pkg: any) => {
    setEditId(pkg.id);
    setForm({
      name: pkg.name || "",
      type: pkg.type || "Holiday",
      destination_id: pkg.destination_id || "",
      price: Number(pkg.price) || 15000,
      duration_days: Number(pkg.duration_days) || 4,
      max_persons: Number(pkg.max_persons) || 6,
      is_featured: Boolean(pkg.is_featured),
      image_url: pkg.image_url || (Array.isArray(pkg.images) && pkg.images[0]) || "",
      includes: Array.isArray(pkg.includes) ? pkg.includes.join(", ") : pkg.includes || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this package?")) return;
    try {
      await api.deletePackage(id);
      setPackages(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete package.");
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem", minHeight: "100vh" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Package Management</h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
              {packages.length} tour & holiday packages listed
            </p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setForm({ ...emptyForm, destination_id: destinations[0]?.id || "" });
              setShowModal(true);
            }}
            className="btn-admin-primary"
          >
            <Plus size={16} /> Add New Package
          </button>
        </div>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: "360px", marginBottom: "1.5rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input
            type="text"
            placeholder="Search packages by title, type, or destination..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-admin"
            style={{ paddingLeft: "2.5rem" }}
          />
        </div>

        {/* Table */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Package Details</th>
                <th>Type</th>
                <th>Destination</th>
                <th>Duration</th>
                <th>Price</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading packages from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No packages found.
                  </td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ color: "white", fontWeight: 600 }}>{p.name}</div>
                      {p.is_featured && (
                        <span style={{ background: "rgba(255,107,53,0.12)", border: "1px solid rgba(255,107,53,0.25)", color: "#FB923C", borderRadius: "4px", padding: "0.1rem 0.4rem", fontSize: "0.68rem", fontWeight: 700 }}>
                          Featured
                        </span>
                      )}
                    </td>
                    <td>
                      <span style={{ background: "rgba(0,102,255,0.08)", border: "1px solid rgba(0,102,255,0.15)", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", color: "#60A5FA" }}>
                        {p.type}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", color: "rgba(255,255,255,0.7)", fontSize: "0.85rem" }}>
                        <MapPin size={12} color="#0066FF" /> {p.destination_name}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", color: "rgba(255,255,255,0.6)", fontSize: "0.85rem" }}>
                        <Clock size={12} /> {p.duration_days} Days
                      </span>
                    </td>
                    <td style={{ color: "#34D399", fontWeight: 700 }}>
                      ₹{Number(p.price).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button
                          onClick={() => handleEdit(p)}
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
                        <button onClick={() => handleDelete(p.id)} className="btn-admin-danger">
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

        {/* Enhanced Modern Package Modal with Scrollable Body */}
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
                    <PackageIcon size={18} />
                  </div>
                  <div>
                    <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.1rem" }}>
                      {editId ? "Edit Tour Package" : "Add New Tour Package"}
                    </h2>
                    <p style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "0.78rem" }}>
                      Configure itineraries, pricing tiers, inclusions, and banner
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
                  {/* Row 1: Title & Type */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Package Title <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        required
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. Magical Goa Beach Escape"
                        className="input-admin"
                      />
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Tour Type
                      </label>
                      <select
                        value={form.type}
                        onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                        className="input-admin"
                      >
                        {packageTypes.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 2: Destination & Duration */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Destination Location
                      </label>
                      <select
                        value={form.destination_id}
                        onChange={e => setForm(f => ({ ...f, destination_id: e.target.value }))}
                        className="input-admin"
                      >
                        <option value="">Select Destination</option>
                        {destinations.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Duration (Days) <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={form.duration_days}
                        onChange={e => setForm(f => ({ ...f, duration_days: Number(e.target.value) }))}
                        className="input-admin"
                      />
                    </div>
                  </div>

                  {/* Row 3: Price & Max Group */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Price (₹) <span style={{ color: "#F87171" }}>*</span>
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
                        Max Group Size
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={form.max_persons}
                        onChange={e => setForm(f => ({ ...f, max_persons: Number(e.target.value) }))}
                        className="input-admin"
                      />
                    </div>
                  </div>

                  {/* Inclusions */}
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Package Inclusions (comma-separated)
                    </label>
                    <input
                      value={form.includes}
                      onChange={e => setForm(f => ({ ...f, includes: e.target.value }))}
                      placeholder="Resort Stay, All Meals, Airport Transfers, Sightseeing, Tour Guide"
                      className="input-admin"
                    />
                  </div>

                  {/* Image Upload */}
                  <ImageUpload
                    value={form.image_url}
                    onChange={(url) => setForm(f => ({ ...f, image_url: url }))}
                    folder="packages"
                    label="Package Showcase Banner"
                  />

                  {/* Featured Checkbox */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "0.6rem",
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}>
                    <input
                      type="checkbox"
                      id="is_featured"
                      checked={form.is_featured}
                      onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      style={{ cursor: "pointer", width: "16px", height: "16px", accentColor: "#0066FF" }}
                    />
                    <label htmlFor="is_featured" style={{ color: "white", fontSize: "0.82rem", cursor: "pointer", fontWeight: 500 }}>
                      Mark as Featured Package (Promote prominently on Homepage)
                    </label>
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
                    {saving ? "Saving..." : editId ? "Update Package" : "Create Package"}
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
