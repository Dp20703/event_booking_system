import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  cancelBooking,
  createBooking,
  getBookingById,
  getMyBookings,
} from "../controllers/booking.controller";

const router = Router();

router.use(authenticate);

// Only customers book tickets and have a personal booking list.
// Admins review all bookings through /api/admin/bookings instead.
router.post("/", authorizeRoles("user"), createBooking);
router.get("/my", authorizeRoles("user"), getMyBookings);

router.get("/:id", getBookingById);
router.patch("/:id/cancel", cancelBooking);

export default router;
