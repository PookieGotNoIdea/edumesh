import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { validateQuery } from "../../middleware/validate-query.middleware.js";

import {
  createReviewHandler,
  listResourceReviews,
  listMyReviews,
  updateReviewHandler,
  listPendingReviews,
  moderateReviewHandler,
} from "./reviews.controller.js";

import {
  createReviewSchema,
  updateReviewSchema,
  moderateReviewSchema,
  reviewQuerySchema,
} from "./reviews.validation.js";

const router = Router();

// Authenticated user's reviews
router.get("/mine", authenticate, listMyReviews);

// Moderator moderation queue
router.get(
  "/moderation/pending",
  authenticate,
  authorizeRoles("MODERATOR"),
  listPendingReviews
);

// Public approved reviews for a resource
router.get(
  "/resource/:resourceId",
  validateQuery(reviewQuerySchema),
  listResourceReviews
);

// Student submits a review
router.post(
  "/resource/:resourceId",
  authenticate,
  verifyOrigin,
  authorizeRoles("STUDENT"),
  validate(createReviewSchema),
  createReviewHandler
);

// Author edits their review
router.patch(
  "/:id",
  authenticate,
  verifyOrigin,
  validate(updateReviewSchema),
  updateReviewHandler
);

// Moderator approves or rejects a review
router.patch(
  "/:id/moderate",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(moderateReviewSchema),
  moderateReviewHandler
);

export default router;
