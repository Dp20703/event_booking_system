import { Router } from "express";

import { getAllBookings, getAllUsers } from "../controllers/admin.controller";
import { authorizeAdmin } from "../middleware/admin.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// All routes below require an authenticated admin.
router.use(authenticate, authorizeAdmin);

router.get("/dashboard", (req, res) => {
  return res.status(200).json({
    message: "Welcome to the admin dashboard",
    admin: req.user,
  });
});

router.get("/bookings", getAllBookings);
router.get("/users", getAllUsers);

export default router;
