import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";

import {
  cancelBooking,
  createBooking,
  getBookingById,
  getMyBookings,
} from "../controllers/booking.controller";

const router = Router();

router.use(authenticate);

router.post("/", createBooking);
router.get("/my", getMyBookings);
router.get("/:id", getBookingById);
router.patch("/:id/cancel", cancelBooking);

export default router;
