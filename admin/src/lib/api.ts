const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const authStorage = {
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("tripgo_admin_token");
  },
  getAdmin: (): any => {
    if (typeof window === "undefined") return null;
    const str = localStorage.getItem("tripgo_admin_user");
    try {
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  },
  setAuth: (token: string, admin: any) => {
    if (typeof window === "undefined") return;
    localStorage.setItem("tripgo_admin_token", token);
    localStorage.setItem("tripgo_admin_user", JSON.stringify(admin));
  },
  clearAuth: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("tripgo_admin_token");
    localStorage.removeItem("tripgo_admin_user");
  },
};

async function fetchWithAuth(path: string, tokenParam?: string | null, options: RequestInit = {}) {
  const token = tokenParam || authStorage.getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 || res.status === 403) {
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/sign-in")) {
      authStorage.clearAuth();
      window.location.href = "/sign-in";
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Admin ID/Password Auth
  login: async (credentials: { username?: string; id?: string; password?: string }) => {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Invalid ID or Password");
    if (data.token) {
      authStorage.setAuth(data.token, data.admin);
    }
    return data;
  },
  logout: () => {
    authStorage.clearAuth();
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  },
  getMe: (token?: string) => fetchWithAuth("/admin/me", token),

  // Dashboard & Management
  getDashboard: (token?: string) => fetchWithAuth("/admin/dashboard", token),
  adminGetUsers: (token?: string, params = "") => fetchWithAuth(`/admin/users?${params}`, token),
  adminGetBookings: (token?: string, params = "") => fetchWithAuth(`/admin/bookings?${params}`, token),
  adminGetPayments: (token?: string, params = "") => fetchWithAuth(`/admin/payments?${params}`, token),
  adminGetReports: (token?: string, params = "") => fetchWithAuth(`/admin/reports?${params}`, token),
  createUser: (data: object, token?: string) => fetchWithAuth("/admin/users", token, { method: "POST", body: JSON.stringify(data) }),
  updateUser: (userId: string, data: object, token?: string) => fetchWithAuth(`/admin/users/${userId}`, token, { method: "PUT", body: JSON.stringify(data) }),
  updateUserRole: (userId: string, role: string, token?: string) =>
    fetchWithAuth(`/admin/users/${userId}/role`, token, { method: "PUT", body: JSON.stringify({ role }) }),
  deleteUser: (userId: string, token?: string) =>
    fetchWithAuth(`/admin/users/${userId}`, token, { method: "DELETE" }),

  // Admin Team Accounts
  adminGetAdmins: (token?: string) => fetchWithAuth("/admin/admins", token),
  adminCreateAdmin: (data: object, token?: string) => fetchWithAuth("/admin/admins", token, { method: "POST", body: JSON.stringify(data) }),
  adminUpdateAdmin: (id: string, data: object, token?: string) => fetchWithAuth(`/admin/admins/${id}`, token, { method: "PUT", body: JSON.stringify(data) }),
  adminDeleteAdmin: (id: string, token?: string) => fetchWithAuth(`/admin/admins/${id}`, token, { method: "DELETE" }),

  getDestinations: (token?: string, params = "") => fetchWithAuth(`/destinations?${params}`, token),
  createDestination: (data: object, token?: string) => fetchWithAuth("/destinations", token, { method: "POST", body: JSON.stringify(data) }),
  updateDestination: (id: string, data: object, token?: string) => fetchWithAuth(`/destinations/${id}`, token, { method: "PUT", body: JSON.stringify(data) }),
  deleteDestination: (id: string, token?: string) => fetchWithAuth(`/destinations/${id}`, token, { method: "DELETE" }),

  getHotels: (token?: string, params = "") => fetchWithAuth(`/hotels?${params}`, token),
  createHotel: (data: object, token?: string) => fetchWithAuth("/hotels", token, { method: "POST", body: JSON.stringify(data) }),
  updateHotel: (id: string, data: object, token?: string) => fetchWithAuth(`/hotels/${id}`, token, { method: "PUT", body: JSON.stringify(data) }),
  deleteHotel: (id: string, token?: string) => fetchWithAuth(`/hotels/${id}`, token, { method: "DELETE" }),

  getPackages: (token?: string, params = "") => fetchWithAuth(`/packages?${params}`, token),
  createPackage: (data: object, token?: string) => fetchWithAuth("/packages", token, { method: "POST", body: JSON.stringify(data) }),
  updatePackage: (id: string, data: object, token?: string) => fetchWithAuth(`/packages/${id}`, token, { method: "PUT", body: JSON.stringify(data) }),
  deletePackage: (id: string, token?: string) => fetchWithAuth(`/packages/${id}`, token, { method: "DELETE" }),

  getTransport: (token?: string, params = "") => fetchWithAuth(`/transport?${params}`, token),
  createTransport: (data: object, token?: string) => fetchWithAuth("/transport", token, { method: "POST", body: JSON.stringify(data) }),
  updateTransport: (id: string, data: object, token?: string) => fetchWithAuth(`/transport/${id}`, token, { method: "PUT", body: JSON.stringify(data) }),
  deleteTransport: (id: string, token?: string) => fetchWithAuth(`/transport/${id}`, token, { method: "DELETE" }),

  updateBookingStatus: (id: string, status: string, token?: string) =>
    fetchWithAuth(`/bookings/${id}/status`, token, { method: "PUT", body: JSON.stringify({ status }) }),
  deleteBooking: (id: string, token?: string) =>
    fetchWithAuth(`/admin/bookings/${id}`, token, { method: "DELETE" }),
  deletePayment: (id: string, token?: string) =>
    fetchWithAuth(`/admin/payments/${id}`, token, { method: "DELETE" }),

  // ImageKit Media Upload
  uploadImage: async (file: File | Blob, folder = "gotrip", token?: string) => {
    const activeToken = token || authStorage.getToken();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const headers: Record<string, string> = {};
    if (activeToken) headers["Authorization"] = `Bearer ${activeToken}`;

    const res = await fetch(`${API_BASE}/upload/imagekit`, {
      method: "POST",
      headers,
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Image upload failed");
    return data;
  },
};
