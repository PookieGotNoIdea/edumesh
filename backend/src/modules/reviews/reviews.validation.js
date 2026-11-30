import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(3000).nullable().optional(),
}).strict();

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().trim().max(3000).nullable().optional(),
}).strict().refine(
  (data) => data.rating !== undefined || data.comment !== undefined,
  { message: "Provide a rating or comment to update" }
);

export const moderateReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  moderationNote: z.string().trim().max(2000).optional(),
}).strict().refine(
  (data) => data.status !== "REJECTED" ||
    Boolean(data.moderationNote?.trim()),
  {
    message: "A reason is required when rejecting a review",
    path: ["moderationNote"],
  }
);

export const reviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();
