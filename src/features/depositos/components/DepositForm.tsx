"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { depositSchema, type DepositValues } from "@/features/depositos/schemas/deposit-schemas";

export function DepositForm() {
  const [success, setSuccess] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DepositValues>({
    resolver: zodResolver(depositSchema),
    mode: "onBlur",
  });

  async function submitDeposit() {
    await Promise.resolve();
    setSuccess("Solicitação de depósito registrada nesta demonstração.");
    reset();
  }

  return (
    <section aria-labelledby="deposit-title" className="rounded-2xl bg-white p-5 sm:p-6">
      <h2 id="deposit-title" className="text-lg font-semibold tracking-tight">Depósito simulado</h2>
      <form className="mt-4" onSubmit={handleSubmit(submitDeposit)} noValidate>
        <label htmlFor="deposit-amount" className="mb-1.5 block text-sm font-medium">Valor</label>
        <input
          {...register("amount")}
          id="deposit-amount"
          inputMode="decimal"
          placeholder="0,00"
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? "deposit-amount-error" : undefined}
          className="min-h-11 w-full rounded-lg border border-black/15 bg-white px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
        />
        {errors.amount ? <p id="deposit-amount-error" role="alert" className="mt-1.5 text-xs text-destructive">{errors.amount.message}</p> : null}
        {success ? <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{success}</p> : null}
        <Button type="submit" disabled={isSubmitting} className="mt-4 min-h-11 w-full sm:w-auto">
          {isSubmitting ? "Solicitando..." : "Solicitar depósito"}
        </Button>
      </form>
    </section>
  );
}
