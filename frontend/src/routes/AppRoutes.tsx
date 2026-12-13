import { Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "@/components/admin/AdminLayout";
import AdminBookings from "@/pages/admin/AdminBookings";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminEvents from "@/pages/admin/AdminEvents";
import AdminUsers from "@/pages/admin/AdminUsers";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import MyBookings from "../pages/bookings/MyBookings";
import Events from "../pages/events/Events";
import NotFound from "../pages/NotFound";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Main events page */}
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route path="/home" element={<Navigate to="/events" replace />} />
      <Route path="/events" element={<Events />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* User bookings */}
      <Route
        path="/bookings"
        element={
          <ProtectedRoute allowedRoles={["user"]}>
            <MyBookings />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
