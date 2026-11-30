import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validateQuery } from "../../middleware/validate-query.middleware.js";

import {
  getMyActivitiesHandler,
  getAllActivitiesHandler,
} from "./activity.controller.js";

import { activityQuerySchema } from "./activity.validation.js";

const router = Router();

router.get(
  "/mine",
  authenticate,
  authorizeRoles("STUDENT"),
  validateQuery(activityQuerySchema),
  getMyActivitiesHandler
);

router.get(
  "/",
  authenticate,
  authorizeRoles("MODERATOR"),
  validateQuery(activityQuerySchema),
  getAllActivitiesHandler
);

export default router;