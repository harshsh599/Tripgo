import AdminSidebar from "@/components/AdminSidebar";
import AdminDashboard from "./AdminDashboard";

export default function DashboardPage() {
  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <main style={{ marginLeft: "240px", flex: 1, padding: "2rem", minHeight: "100vh" }}>
        <AdminDashboard />
      </main>
    </div>
  );
}
