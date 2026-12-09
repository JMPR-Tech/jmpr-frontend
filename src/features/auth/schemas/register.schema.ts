import { z } from "zod";
import { cpfSchema, emailSchema, phoneSchema, validationMessages } from "@/lib/validation";

export const registrationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, validationMessages.required)
      .refine((value) => value.split(/\s+/).filter(Boolean).length >= 2, validationMessages.fullName),
    email: emailSchema,
    phone: phoneSchema.refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return (digits.length === 10 || digits.length === 11) && /^\d{10,11}$/.test(digits);
      },
      validationMessages.phone,
    ),
    cpf: cpfSchema,
    password: z.string().min(1, validationMessages.required),
    passwordConfirmation: z.string().min(1, validationMessages.required),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: validationMessages.passwordConfirmation,
  });

export type RegistrationValues = z.infer<typeof registrationSchema>;
