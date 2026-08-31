"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Users, Search, Shield, Trash2, Edit, Plus, UserPlus, Check, X } from "lucide-react";
import { api, authStorage } from "@/lib/api";

const emptyUserForm = { name: "", email: "", phone: "", role: "user" };

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyUserForm);
  const [saving, setSaving] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const fetchUsers = () => {
    setLoading(true);
    api.adminGetUsers()
      .then(res => {
        setUsers(res.users || []);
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
    fetchUsers();
  }, [router]);

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) {
      alert("Email is required");
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await api.updateUser(editId, { name: form.name, email: form.email, phone: form.phone });
        setUsers(prev => prev.map(u => (u.id === editId || u.clerk_user_id === editId) ? { ...u, ...form } : u));
      } else {
        const res = await api.createUser(form);
        setUsers(prev => [res.user || { ...form, id: `u_${Date.now()}`, clerk_user_id: `user_${Date.now()}`, created_at: new Date().toISOString() }, ...prev]);
      }
      setShowModal(false);
      setForm(emptyUserForm);
      setEditId(null);
      fetchUsers();
    } catch (err: any) {
      alert(err.message || "Failed to save user.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user: any) => {
    setEditId(user.id || user.clerk_user_id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "user",
    });
    setShowModal(true);
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Are you sure you want to permanently delete this user?")) return;
    setLoadingAction(userId);
    try {
      await api.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId && u.clerk_user_id !== userId));
    } catch (err: any) {
      alert(err.message || "Failed to delete user.");
    } finally {
      setLoadingAction(null);
    }
  };

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    setLoadingAction(`role_${userId}`);
    try {
      await api.updateUserRole(userId, newRole);
      setUsers(prev => prev.map(u => (u.clerk_user_id === userId || u.id === userId) ? { ...u, role: newRole } : u));
    } catch (err: any) {
      alert(err.message || "Failed to update role.");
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
              <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Customer Accounts</h1>
              <span style={{ background: "rgba(0,212,170,0.12)", border: "1px solid rgba(0,212,170,0.25)", color: "#34D399", borderRadius: "9999px", padding: "0.15rem 0.5rem", fontSize: "0.72rem", fontWeight: 700 }}>
                Travelers
              </span>
            </div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
              Manage customer accounts, traveler contact info, and booking history.
            </p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setForm(emptyUserForm);
              setShowModal(true);
            }}
            className="btn-admin-primary"
          >
            <UserPlus size={16} /> Add Customer
          </button>
        </div>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: "360px", marginBottom: "1.5rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input
            id="user-search"
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-admin"
            style={{ paddingLeft: "2.5rem" }}
          />
        </div>

        {/* Users Table */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "1rem", overflow: "hidden" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Registered</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    Loading users from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "rgba(255,255,255,0.4)" }}>
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map(u => {
                  const identifier = u.id || u.clerk_user_id;
                  return (
                    <tr key={identifier}>
                      <td>
                        <div>
                          <div style={{ color: "white", fontWeight: 600 }}>{u.name || "Unnamed User"}</div>
                          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>{u.email}</div>
                        </div>
                      </td>
                      <td style={{ color: "rgba(255,255,255,0.6)" }}>{u.phone || "—"}</td>
                      <td>
                        <span style={{
                          background: u.role === "admin" ? "rgba(0,102,255,0.12)" : "rgba(255,255,255,0.05)",
                          border: `1px solid ${u.role === "admin" ? "rgba(0,102,255,0.2)" : "rgba(255,255,255,0.1)"}`,
                          borderRadius: "4px",
                          padding: "0.2rem 0.6rem",
                          fontSize: "0.75rem",
                          color: u.role === "admin" ? "#60A5FA" : "rgba(255,255,255,0.5)",
                          fontWeight: 600,
                        }}>
                          {u.role || "user"}
                        </span>
                      </td>
                      <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                        {u.created_at ? new Date(u.created_at).toISOString().split("T")[0] : "—"}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                          <button
                            onClick={() => toggleRole(u.clerk_user_id || u.id, u.role || "user")}
                            disabled={loadingAction === `role_${identifier}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.35rem",
                              padding: "0.4rem 0.75rem",
                              background: "rgba(0,102,255,0.08)",
                              border: "1px solid rgba(0,102,255,0.18)",
                              borderRadius: "0.5rem",
                              color: "#60A5FA",
                              fontSize: "0.78rem",
                              cursor: "pointer",
                            }}
                          >
                            <Shield size={13} />
                            {u.role === "admin" ? "Revoke Admin" : "Make Admin"}
                          </button>

                          <button
                            onClick={() => handleEdit(u)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.35rem",
                              padding: "0.4rem 0.75rem",
                              background: "rgba(255,255,255,0.04)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: "0.5rem",
                              color: "rgba(255,255,255,0.75)",
                              fontSize: "0.78rem",
                              cursor: "pointer",
                            }}
                          >
                            <Edit size={13} /> Edit
                          </button>

                          <button
                            onClick={() => handleDelete(identifier)}
                            disabled={loadingAction === identifier}
                            className="btn-admin-danger"
                            title="Delete user"
                          >
                            <Trash2 size={13} /> {loadingAction === identifier ? "..." : "Delete"}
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

        {/* Create / Edit User Modal with Scrollable Body */}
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
                  {editId ? "Edit Customer Profile" : "Add New Customer"}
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
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Rahul Sharma"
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
                      placeholder="e.g. rahul@example.com"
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
                      placeholder="e.g. +91 98765 43210"
                      className="input-admin"
                    />
                  </div>

                  {!editId && (
                    <div>
                      <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
                        Role
                      </label>
                      <select
                        value={form.role}
                        onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                        className="input-admin"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  )}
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
                    {saving ? "Saving..." : editId ? "Update User" : "Create User"}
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
