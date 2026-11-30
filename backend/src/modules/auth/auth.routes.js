import { Router } from "express";
import {
  register,
  login,
  getCurrentUser,
  logout,
} from "./auth.controller.js";
import { registerSchema, loginSchema } from "./auth.validation.js";
import { validate } from "../../middleware/validate.middleware.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";

const router = Router();

router.post("/register", verifyOrigin, validate(registerSchema), register);
router.post("/login", verifyOrigin, validate(loginSchema), login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", verifyOrigin, logout);

export default router;