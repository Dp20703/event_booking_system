import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  console.log("Admin user:", user);
  console.log("Auth loading:", loading);

  // Wait until authentication is restored.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading user...</p>
      </div>
    );
  }

  // Redirect if not logged in.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect normal users.
  if (user.role !== "admin") {
    return <Navigate to="/events" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="min-h-screen lg:pl-64">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
