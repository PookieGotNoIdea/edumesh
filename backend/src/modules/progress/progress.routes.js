import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";

import {
  getProgressHandler,
  updateProgressHandler,
  resetProgressHandler,
} from "./progress.controller.js";

import { updateProgressSchema } from "./progress.validation.js";

const router = Router();

// All progress endpoints are restricted to authenticated students
router.use(authenticate, authorizeRoles("STUDENT"));

// Overall and subject-wise learning progress
router.get("/", getProgressHandler);

// Update a topic's progress
router.put(
  "/topics/:topicId",
  verifyOrigin,
  validate(updateProgressSchema),
  updateProgressHandler
);

// Reset a topic to NOT_STARTED
router.delete(
  "/topics/:topicId",
  verifyOrigin,
  resetProgressHandler
);

export default router;
