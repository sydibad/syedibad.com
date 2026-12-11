import { z } from "zod";

export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  channel: z.string().trim().max(300).optional().default(""),
  service: z.string().trim().max(120).optional().default(""),
  volume: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().max(4000).optional().default(""),
  honeypot: z.string().optional().default(""),
});

export type Inquiry = z.infer<typeof inquirySchema>;
