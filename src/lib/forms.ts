import { z } from "zod";

export const TOPICS = [
  { id: "dock", label: "Aluminum dock" },
  { id: "ice-house", label: "Skid ice house" },
  { id: "prop-repair", label: "Prop repair" },
  { id: "tube-lights", label: "Solar tube lights" },
  { id: "dealer", label: "Dealers" },
  { id: "other", label: "Something else" },
] as const;
export type TopicId = (typeof TOPICS)[number]["id"];
const topicIds = TOPICS.map((t) => t.id) as [TopicId, ...TopicId[]];

const phone = z
  .string()
  .trim()
  .max(24, "Phone number is too long")
  .regex(/^[0-9()+\-.\s]*$/, "Use digits, spaces, dashes or parentheses only")
  .optional()
  .or(z.literal(""));

const base = {
  name: z.string().trim().min(2, "Please enter your name").max(80, "That name is too long"),
  email: z.string().trim().max(120).pipe(z.email("Enter a valid email address")),
  phone,
  zip: z
    .string()
    .trim()
    .regex(/^(\d{5}(-\d{4})?)?$/, "Enter a 5-digit ZIP code")
    .optional()
    .or(z.literal("")),
  topic: z.enum(topicIds, { error: "Choose a topic" }),
  /** honeypot: real users never fill this in */
  website: z.string().max(0).optional().or(z.literal("")),
};

export const contactSchema = z.object({ ...base, message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000, "Please keep it under 2,000 characters") });
export const quoteSchema = z.object({ ...base, message: z.string().trim().max(2000, "Please keep it under 2,000 characters").optional().or(z.literal("")), code: z.string().min(10).max(4000) });

export type ContactInput = z.input<typeof contactSchema>;
export type QuoteInput = z.input<typeof quoteSchema>;

export interface ApiResult {
  status: "delivered" | "demo" | "failed" | "invalid" | "rate-limited";
  reference?: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  quote?: { subtotal: number; pendingCount: number; lineCount: number };
}
