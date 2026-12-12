import { Router } from "express";

import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
} from "../controllers/event.controller";

import { authorizeAdmin } from "../middleware/admin.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// All event routes require authentication.
router.use(authenticate);

// Normal users and admins can view events.
router.get("/", getAllEvents);
router.get("/:id", getEventById);

// Only admins can modify events.
router.post("/", authorizeAdmin, createEvent);
router.put("/:id", authorizeAdmin, updateEvent);
router.delete("/:id", authorizeAdmin, deleteEvent);

export default router;
