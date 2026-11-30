import { z } from "zod";

const resourceTypes = [
  "DOCUMENT",
  "VIDEO",
  "ARTICLE",
  "WEBSITE",
  "OTHER",
];

const httpUrlSchema = z.string()
  .trim()
  .url()
  .max(2048)
  .refine((value) => {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  }, "Only HTTP and HTTPS URLs are allowed");

export const createResourceSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(5000).optional(),
  url: httpUrlSchema,
  type: z.enum(resourceTypes),
  subjectId: z.string().min(1),
  topicId: z.string().min(1),
}).strict();

export const reviewResourceSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().max(2000).optional(),
}).strict().refine(
  (data) => data.status !== "REJECTED" ||
    Boolean(data.reviewNote?.trim()),
  {
    message: "A review reason is required when rejecting a resource",
    path: ["reviewNote"],
  }
);

export const resourceQuerySchema = z.object({
  subjectId: z.string().min(1).optional(),
  topicId: z.string().min(1).optional(),
  type: z.enum(resourceTypes).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();
