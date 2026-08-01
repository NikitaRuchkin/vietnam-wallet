import { z } from "zod";

export const archiveNewsSchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(300),
  summary: z.string().max(500).optional().default(""),
  url: z.string().url().max(2000),
  source: z.string().max(120).optional().default(""),
  publishedAt: z.string().nullable().optional(),
});
