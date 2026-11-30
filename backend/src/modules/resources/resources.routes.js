import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { validateQuery } from "../../middleware/validate-query.middleware.js";

import {
  createResourceHandler,
  listResources,
  getResource,
  listMyResources,
  listPendingResources,
  reviewResourceHandler,
} from "./resources.controller.js";

import {
  createResourceSchema,
  reviewResourceSchema,
  resourceQuerySchema,
} from "./resources.validation.js";

const router = Router();

// Authenticated user's resources
router.get("/mine", authenticate, listMyResources);

// Moderator moderation queue
router.get(
  "/moderation/pending",
  authenticate,
  authorizeRoles("MODERATOR"),
  listPendingResources
);

// Public approved resources
router.get("/", validateQuery(resourceQuerySchema), listResources);
router.get("/:id", getResource);

// Student resource submission
router.post(
  "/",
  authenticate,
  verifyOrigin,
  validate(createResourceSchema),
  createResourceHandler
);

// Moderator review
router.patch(
  "/:id/review",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(reviewResourceSchema),
  reviewResourceHandler
);

export default router;
