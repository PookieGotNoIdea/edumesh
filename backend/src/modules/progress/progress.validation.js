import { z } from "zod";

export const updateProgressSchema = z.object({
  status: z.enum(["IN_PROGRESS", "COMPLETED"]),
}).strict();
