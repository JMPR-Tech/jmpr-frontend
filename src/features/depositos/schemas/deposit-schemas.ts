import { z } from "zod";
import { moneySchema } from "@/lib/validation";

export const depositSchema = z.object({
  amount: moneySchema({ minCents: 100, maxCents: 100_000_00 }),
});

export type DepositValues = z.infer<typeof depositSchema>;
