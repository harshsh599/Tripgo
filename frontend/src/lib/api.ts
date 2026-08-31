const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function fetchWithAuth(
  path: string,
  token: string | null,
  options: RequestInit = {}
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Destinations
  getDestinations: (params = "", token: string | null = null) =>
    fetchWithAuth(`/destinations?${params}`, token),
  getDestination: (id: string, token: string | null = null) =>
    fetchWithAuth(`/destinations/${id}`, token),
  getCategories: () => fetchWithAuth("/destinations/categories", null),

  // Hotels
  getHotels: (params = "", token: string | null = null) =>
    fetchWithAuth(`/hotels?${params}`, token),
  getHotel: (id: string, token: string | null = null) =>
    fetchWithAuth(`/hotels/${id}`, token),
  submitReview: (hotelId: string, data: object, token: string) =>
    fetchWithAuth(`/hotels/${hotelId}/reviews`, token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Packages
  getPackages: (params = "", token: string | null = null) =>
    fetchWithAuth(`/packages?${params}`, token),
  getPackage: (id: string, token: string | null = null) =>
    fetchWithAuth(`/packages/${id}`, token),
  comparePackages: (ids: string[], token: string | null = null) =>
    fetchWithAuth(`/packages/compare?ids=${ids.join(",")}`, token),

  // Transport
  getTransport: (params = "", token: string | null = null) =>
    fetchWithAuth(`/transport?${params}`, token),

  // Bookings
  createBooking: (data: object, token: string) =>
    fetchWithAuth("/bookings", token, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getBookings: (token: string, params = "") =>
    fetchWithAuth(`/bookings?${params}`, token),
  getBooking: (id: string, token: string) =>
    fetchWithAuth(`/bookings/${id}`, token),
  cancelBooking: (id: string, token: string) =>
    fetchWithAuth(`/bookings/${id}/cancel`, token, { method: "PUT" }),

  // Payments
  initiatePayment: (bookingId: string, token: string) =>
    fetchWithAuth("/payments", token, {
      method: "POST",
      body: JSON.stringify({ booking_id: bookingId }),
    }),
  verifyPayment: (data: object, token: string) =>
    fetchWithAuth("/payments/verify", token, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getPayments: (token: string) => fetchWithAuth("/payments", token),
  getInvoice: (paymentId: string, token: string) =>
    fetchWithAuth(`/payments/${paymentId}/invoice`, token),

  // Admin
  getDashboard: (token: string) => fetchWithAuth("/admin/dashboard", token),
  adminGetUsers: (token: string, params = "") =>
    fetchWithAuth(`/admin/users?${params}`, token),
  adminGetBookings: (token: string, params = "") =>
    fetchWithAuth(`/admin/bookings?${params}`, token),
  adminGetPayments: (token: string, params = "") =>
    fetchWithAuth(`/admin/payments?${params}`, token),
  adminGetReports: (token: string, params = "") =>
    fetchWithAuth(`/admin/reports?${params}`, token),
  updateUserRole: (userId: string, role: string, token: string) =>
    fetchWithAuth(`/admin/users/${userId}/role`, token, {
      method: "PUT",
      body: JSON.stringify({ role }),
    }),
};
