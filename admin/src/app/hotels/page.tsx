"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import ImageUpload from "@/components/ImageUpload";
import { Hotel, Plus, Trash2, Edit, Search, Star, MapPin, X } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const emptyForm = {
  name: "",
  destination_id: "",
  address: "",
  price_per_night: 5000,
  star_rating: 4,
  image_url: "",
  amenities: "WiFi, Restaurant, Pool, Room Service",
};

export default function AdminHotelsPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchHotels = () => {
    setLoading(true);
    api.getHotels()
      .then(res => {
        setHotels((res.hotels || []).map((h: any) => ({
          ...h,
          destination_name: h.destination?.name || "Unassigned",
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
    fetchHotels();
    fetchDestinations();
  }, [router]);

  const filtered = hotels.filter(h =>
    !search ||
    h.name?.toLowerCase().includes(search.toLowerCase()) ||
    h.destination_name?.toLowerCase().includes(search.toLowerCase()) ||
    h.address?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price_per_night) {
      alert("Hotel name and price per night are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        destination_id: form.destination_id || (destinations[0]?.id || "00000000-0000-0000-0000-000000000000"),
        address: form.address,
        price_per_night: Number(form.price_per_night),
        star_rating: Number(form.star_rating),
        image_url: form.image_url,
        images: form.image_url ? [form.image_url] : [],
        amenities: typeof form.amenities === "string" ? form.amenities.split(",").map(s => s.trim()).filter(Boolean) : form.amenities,
      };

      if (editId) {
        await api.updateHotel(editId, payload);
        const destName = destinations.find(d => d.id === payload.destination_id)?.name || "Assigned";
        setHotels(prev => prev.map(h => h.id === editId ? { ...h, ...payload, destination_name: destName } : h));
      } else {
        const res = await api.createHotel(payload);
        const destName = destinations.find(d => d.id === payload.destination_id)?.name || "Assigned";
        setHotels(prev => [
          { ...(res.hotel || payload), id: res.hotel?.id || `h_${Date.now()}`, rating: 4.8, destination_name: destName },
          ...prev,
        ]);
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
      fetchHotels();
    } catch (err: any) {
      alert(err.message || "Failed to save hotel.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hotel: any) => {
    setEditId(hotel.id);
    setForm({
      name: hotel.name || "",
      destination_id: hotel.destination_id || "",
      address: hotel.address || "",
      price_per_night: Number(hotel.price_per_night) || 5000,
      star_rating: hotel.star_rating || 4,
      image_url: hotel.image_url || (Array.isArray(hotel.images) && hotel.images[0]) || "",
      amenities: Array.isArray(hotel.amenities) ? hotel.amenities.join(", ") : hotel.amenities || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hotel?")) return;
    try {
      await api.deleteHotel(id);
      setHotels(prev => prev.filter(h => h.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete hotel.");
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem", minHeight: "100vh" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Hotel Management</h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
              {hotels.length} listed hotels across destinations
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
            <Plus size={16} /> Add New Hotel
          </button>
        </div>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: "360px", marginBottom: "1.5rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input
            type="text"
            placeholder="Search hotels or locations..."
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
                <th>Hotel Name</th>
                <th>Destination</th>
                <th>Price / Night</th>
                <th>Star Rating</th>
                <th>Amenities</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading hotels from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No hotels found.
                  </td>
                </tr>
              ) : (
                filtered.map(h => (
                  <tr key={h.id}>
                    <td>
                      <div style={{ color: "white", fontWeight: 600 }}>{h.name}</div>
                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>{h.address || "No address specified"}</div>
                    </td>
                    <td>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        background: "rgba(0,102,255,0.08)",
                        border: "1px solid rgba(0,102,255,0.15)",
                        borderRadius: "4px",
                        padding: "0.2rem 0.5rem",
                        fontSize: "0.75rem",
                        color: "#60A5FA",
                      }}>
                        <MapPin size={11} /> {h.destination_name}
                      </span>
                    </td>
                    <td style={{ color: "#34D399", fontWeight: 700 }}>
                      ₹{Number(h.price_per_night).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#FBBF24", fontSize: "0.8rem" }}>
                        <Star size={13} fill="currentColor" />
                        <span>{h.star_rating} Star</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", maxWidth: "240px" }}>
                        {(Array.isArray(h.amenities) ? h.amenities : []).slice(0, 3).map((a: string) => (
                          <span key={a} style={{ background: "rgba(255,255,255,0.04)", borderRadius: "4px", padding: "0.15rem 0.4rem", fontSize: "0.7rem", color: "rgba(255,255,255,0.5)" }}>
                            {a}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button
                          onClick={() => handleEdit(h)}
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
                        <button onClick={() => handleDelete(h.id)} className="btn-admin-danger">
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

        {/* Enhanced Modern Hotel Modal with Scrollable Body */}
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
                    <Hotel size={18} />
                  </div>
                  <div>
                    <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.1rem" }}>
                      {editId ? "Edit Hotel Details" : "Add New Hotel"}
                    </h2>
                    <p style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "0.78rem" }}>
                      Configure luxury stays, pricing, amenities, and photos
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
                  {/* Row 1: Hotel Name & Destination */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Hotel Name <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        required
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. Taj Exotica Resort & Spa"
                        className="input-admin"
                      />
                    </div>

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
                  </div>

                  {/* Row 2: Price & Star Rating */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Price per Night (₹) <span style={{ color: "#F87171" }}>*</span>
                      </label>
                      <input
                        type="number"
                        required
                        value={form.price_per_night}
                        onChange={e => setForm(f => ({ ...f, price_per_night: Number(e.target.value) }))}
                        className="input-admin"
                      />
                    </div>
                    <div>
                      <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Star Rating
                      </label>
                      <select
                        value={form.star_rating}
                        onChange={e => setForm(f => ({ ...f, star_rating: Number(e.target.value) }))}
                        className="input-admin"
                      >
                        {[1, 2, 3, 4, 5].map(s => (
                          <option key={s} value={s}>{s} Star Hotel</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Address / Vicinity
                    </label>
                    <input
                      value={form.address}
                      onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                      placeholder="e.g. Benaulim Beach Road, South Goa"
                      className="input-admin"
                    />
                  </div>

                  {/* Amenities */}
                  <div>
                    <label style={{ color: "rgba(255, 255, 255, 0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Amenities (comma-separated)
                    </label>
                    <input
                      value={form.amenities}
                      onChange={e => setForm(f => ({ ...f, amenities: e.target.value }))}
                      placeholder="Pool, Spa, Beach Access, Free WiFi, Fine Dining"
                      className="input-admin"
                    />
                  </div>

                  {/* Image Upload */}
                  <ImageUpload
                    value={form.image_url}
                    onChange={(url) => setForm(f => ({ ...f, image_url: url }))}
                    folder="hotels"
                    label="Hotel Showcase Photo"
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
                    type="submit"
                    disabled={saving}
                    className="btn-admin-primary"
                    style={{ padding: "0.55rem 1.5rem" }}
                  >
                    {saving ? "Saving..." : editId ? "Update Hotel" : "Create Hotel"}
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
