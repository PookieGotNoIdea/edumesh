import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";

import {
  listSubjects,
  getSubject,
  createSubjectHandler,
  updateSubjectHandler,
  deleteSubjectHandler,
} from "./subjects.controller.js";

import {
  createSubjectSchema,
  updateSubjectSchema,
} from "./subjects.validation.js";

const router = Router();

// Public routes
router.get("/", listSubjects);
router.get("/:id", getSubject);

// Moderator-only routes
router.post(
  "/",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(createSubjectSchema),
  createSubjectHandler
);

router.patch(
  "/:id",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(updateSubjectSchema),
  updateSubjectHandler
);

router.delete(
  "/:id",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  deleteSubjectHandler
);

export default router;
