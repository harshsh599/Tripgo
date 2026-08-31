"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { UserCog, Shield, ShieldCheck, ShieldAlert, Plus, Trash2, Edit, Search, X, Lock, Mail, Phone, User, Key } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const emptyAdminForm = {
  name: "",
  email: "",
  phone: "",
  role: "Operations Admin",
  password: "",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isEditingRoot, setIsEditingRoot] = useState(false);
  const [form, setForm] = useState(emptyAdminForm);
  const [saving, setSaving] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const fetchAdmins = () => {
    setLoading(true);
    api.adminGetAdmins()
      .then(res => {
        setAdmins(res.admins || []);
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
    fetchAdmins();
  }, [router]);

  const filtered = admins.filter(a =>
    !search ||
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.role?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.name) {
      alert("Name and email are required");
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        const payload: any = {
          name: form.name,
          email: form.email,
          phone: form.phone,
          role: isEditingRoot ? "Super Admin" : form.role,
        };
        if (form.password) payload.password = form.password;

        const res = await api.adminUpdateAdmin(editId, payload);
        setAdmins(prev => prev.map(a => a.id === editId ? { ...a, ...payload } : a));

        // If editing own root profile, update local auth admin state
        if (isEditingRoot) {
          const currentAdmin = authStorage.getAdmin();
          if (currentAdmin) {
            authStorage.setAuth(authStorage.getToken() || "", {
              ...currentAdmin,
              name: form.name,
              email: form.email,
            });
          }
        }
      } else {
        const res = await api.adminCreateAdmin(form);
        setAdmins(prev => [...prev, res.admin || { ...form, id: `admin_${Date.now()}`, is_root: false, created_at: new Date().toISOString() }]);
      }
      setShowModal(false);
      setForm(emptyAdminForm);
      setEditId(null);
      setIsEditingRoot(false);
    } catch (err: any) {
      alert(err.message || "Failed to save admin.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (admin: any) => {
    setEditId(admin.id);
    setIsEditingRoot(Boolean(admin.is_root || admin.id === "admin"));
    setForm({
      name: admin.name || "",
      email: admin.email || "",
      phone: admin.phone || "",
      role: admin.role || "Operations Admin",
      password: "",
    });
    setShowModal(true);
  };

  const handleDelete = async (admin: any) => {
    if (admin.is_root || admin.id === "admin") {
      alert("The primary Super Administrator account cannot be removed.");
      return;
    }
    if (!confirm(`Are you sure you want to remove administrator privileges for ${admin.name}?`)) return;
    setLoadingAction(admin.id);
    try {
      await api.adminDeleteAdmin(admin.id);
      setAdmins(prev => prev.filter(a => a.id !== admin.id));
    } catch (err: any) {
      alert(err.message || "Failed to delete admin.");
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem", minHeight: "100vh" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Admin Team & Roles</h1>
              <span style={{ background: "rgba(0,102,255,0.12)", border: "1px solid rgba(0,102,255,0.25)", color: "#60A5FA", borderRadius: "9999px", padding: "0.15rem 0.5rem", fontSize: "0.72rem", fontWeight: 700 }}>
                {admins.length} Staff
              </span>
            </div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
              Superadmin control center: edit master data, manage administrative staff, and configure permissions.
            </p>
          </div>

          <button
            onClick={() => {
              setEditId(null);
              setIsEditingRoot(false);
              setForm(emptyAdminForm);
              setShowModal(true);
            }}
            className="btn-admin-primary"
          >
            <Plus size={16} /> Add Admin Account
          </button>
        </div>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: "360px", marginBottom: "1.5rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input
            type="text"
            placeholder="Search admin users..."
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
                <th>Administrator</th>
                <th>Contact</th>
                <th>Role & Scope</th>
                <th>Created</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading admin accounts from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No admin accounts found.
                  </td>
                </tr>
              ) : (
                filtered.map(a => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "10px",
                          background: a.is_root ? "linear-gradient(135deg, #0066FF, #00D4AA)" : "rgba(255,255,255,0.06)",
                          border: `1px solid ${a.is_root ? "rgba(0,102,255,0.5)" : "rgba(255,255,255,0.1)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                        }}>
                          {a.is_root ? <ShieldCheck size={18} /> : <UserCog size={18} />}
                        </div>
                        <div>
                          <div style={{ color: "white", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            {a.name}
                            {a.is_root && (
                              <span style={{ background: "rgba(0,212,170,0.12)", color: "#34D399", border: "1px solid rgba(0,212,170,0.25)", borderRadius: "4px", padding: "0.1rem 0.35rem", fontSize: "0.68rem", fontWeight: 700 }}>
                                Primary Root
                              </span>
                            )}
                          </div>
                          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>{a.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.85rem" }}>{a.phone || "—"}</div>
                    </td>
                    <td>
                      <span style={{
                        background: a.is_root ? "rgba(0,102,255,0.15)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${a.is_root ? "rgba(0,102,255,0.3)" : "rgba(255,255,255,0.1)"}`,
                        color: a.is_root ? "#60A5FA" : "rgba(255,255,255,0.75)",
                        borderRadius: "9999px",
                        padding: "0.25rem 0.65rem",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}>
                        {a.role}
                      </span>
                    </td>
                    <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem" }}>
                      {a.created_at ? new Date(a.created_at).toISOString().split("T")[0] : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button
                          onClick={() => handleEdit(a)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.35rem",
                            padding: "0.35rem 0.75rem",
                            background: a.is_root ? "rgba(0,212,170,0.1)" : "rgba(255,255,255,0.04)",
                            border: `1px solid ${a.is_root ? "rgba(0,212,170,0.3)" : "rgba(255,255,255,0.1)"}`,
                            borderRadius: "0.5rem",
                            color: a.is_root ? "#34D399" : "rgba(255,255,255,0.75)",
                            fontSize: "0.78rem",
                            cursor: "pointer",
                            fontWeight: a.is_root ? 600 : 400,
                          }}
                        >
                          <Edit size={12} /> {a.is_root ? "Edit Profile" : "Edit"}
                        </button>

                        {!a.is_root && (
                          <button
                            onClick={() => handleDelete(a)}
                            disabled={loadingAction === a.id}
                            className="btn-admin-danger"
                            title="Remove admin"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Create / Edit Admin Modal with Scrollable Body */}
        {showModal && (
          <div
            className="admin-modal-backdrop"
            onClick={e => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="admin-modal-container" style={{ maxWidth: "520px" }}>
              {/* Sticky Modal Header */}
              <div className="admin-modal-header">
                <h2 style={{ color: "white", fontSize: "1.15rem", fontWeight: 700 }}>
                  {editId ? (isEditingRoot ? "Edit Super Administrator Profile" : "Edit Admin Account") : "Add Admin Account"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer" }}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
                {/* Scrollable Modal Body */}
                <div className="admin-modal-body">
                  <div>
                    <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Full Name <span style={{ color: "#F87171" }}>*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Super Administrator / Vikram Verma"
                      className="input-admin"
                    />
                  </div>

                  <div>
                    <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Email Address <span style={{ color: "#F87171" }}>*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="e.g. admin@tripgo.com"
                      className="input-admin"
                    />
                  </div>

                  <div>
                    <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="e.g. +91 98000 00000"
                      className="input-admin"
                    />
                  </div>

                  {!isEditingRoot && (
                    <div>
                      <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Admin Role & Scope
                      </label>
                      <select
                        value={form.role}
                        onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                        className="input-admin"
                      >
                        <option value="Operations Admin">Operations Admin</option>
                        <option value="Booking Manager">Booking Manager</option>
                        <option value="Content Editor">Content Editor</option>
                        <option value="Finance & Billing">Finance & Billing</option>
                        <option value="Super Admin">Super Admin</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                      {editId ? "Change Password (optional)" : "Admin Password (optional)"}
                    </label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      placeholder={editId ? "Leave blank to keep current password" : "Enter password"}
                      className="input-admin"
                    />
                  </div>
                </div>

                {/* Sticky Modal Footer */}
                <div className="admin-modal-footer">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      padding: "0.55rem 1.25rem",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "0.625rem",
                      color: "rgba(255,255,255,0.7)",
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
                    {saving ? "Saving..." : editId ? "Update Account" : "Create Admin"}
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
