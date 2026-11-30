import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  getProfile,
  updateProfile,
} from "./users.controller.js";
import { updateProfileSchema } from "./users.validation.js";

const router = Router();

router.get("/me", authenticate, getProfile);

router.patch(
  "/me",
  authenticate,
  verifyOrigin,
  validate(updateProfileSchema),
  updateProfile
);

export default router;
