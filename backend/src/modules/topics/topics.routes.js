import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { verifyOrigin } from "../../middleware/origin.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";

import {
  createTopicHandler,
  updateTopicHandler,
  deleteTopicHandler,
} from "./topics.controller.js";

import {
  createTopicSchema,
  updateTopicSchema,
} from "./topics.validation.js";

const router = Router();

router.post(
  "/subjects/:subjectId/topics",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(createTopicSchema),
  createTopicHandler
);

router.patch(
  "/topics/:id",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  validate(updateTopicSchema),
  updateTopicHandler
);

router.delete(
  "/topics/:id",
  authenticate,
  verifyOrigin,
  authorizeRoles("MODERATOR"),
  deleteTopicHandler
);

export default router;
