import { z } from "zod";
import { messageSchema } from "@/lib/validation";

export const assistantMessageSchema = z.object({
  message: messageSchema,
});

export type AssistantMessageValues = z.infer<typeof assistantMessageSchema>;
