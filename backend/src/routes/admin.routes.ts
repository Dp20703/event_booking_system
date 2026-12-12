import { Router } from "express";

import { authorizeAdmin } from "../middleware/admin.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/dashboard", authenticate, authorizeAdmin, (req, res) => {
  return res.status(200).json({
    message: "Welcome to the admin dashboard",
    admin: req.user,
  });
});

export default router;
