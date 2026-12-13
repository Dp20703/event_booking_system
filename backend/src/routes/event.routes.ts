import { Router } from "express";

import {
  addSeats,
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  searchEvents,
  updateEvent,
} from "../controllers/event.controller";

import { authorizeAdmin } from "../middleware/admin.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// All event routes require authentication.
router.use(authenticate);

// Normal users and admins can view events.
router.get("/", getAllEvents);

// Search events (must be before /:id).
router.get("/search", searchEvents);
router.get("/:id", getEventById);

// Admin-only operations.
router.post("/", authorizeAdmin, createEvent);
router.post("/:id/add-seats", authorizeAdmin, addSeats);
router.put("/:id", authorizeAdmin, updateEvent);
router.delete("/:id", authorizeAdmin, deleteEvent);

export default router;
