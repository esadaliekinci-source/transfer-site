import AdminDashboard from "@/components/admin/AdminDashboard";

// Access is enforced by src/middleware.ts (signed session cookie) and again inside every /api/admin route.
export default function AdminPage() {
  return <AdminDashboard />;
}
