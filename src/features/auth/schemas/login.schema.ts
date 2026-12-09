import { z } from "zod";
import { emailSchema } from "@/lib/validation";

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .regex(/^[0-9]{8}$/, "Informe uma senha com exatamente 8 dígitos numéricos."),
});

export type LoginValues = z.infer<typeof loginSchema>;
