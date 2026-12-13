import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import MyBookings from "../pages/bookings/MyBookings";
import Events from "../pages/events/Events";
import NotFound from "../pages/NotFound";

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
      <Route path="/my-bookings" element={<MyBookings />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
