"use client";

import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { MaskedInput } from "@/components/ui/masked-input";
import { registrationSchema, type RegistrationValues } from "@/features/auth/schemas/register.schema";
import { maskCpf, maskPhone } from "@/lib/masks";
import { digitsOnly } from "@/lib/validation";
import { normalizeApiError } from "@/lib/api-error";

type RegisterFormProps = {
  onSubmitRegistration?: (values: RegistrationValues & { cpf: string; phone: string }) => Promise<void> | void;
  onSuccess?: (email: string) => void;
  onClose?: () => void;
};

export function RegisterForm({
  onSubmitRegistration,
  onSuccess,
  onClose,
}: RegisterFormProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      cpf: "",
      password: "",
      passwordConfirmation: "",
    },
  });

  async function submitRegistration(values: RegistrationValues) {
    setApiError("");
    setSuccess("");
    try {
      const cleaned = {
        ...values,
        cpf: digitsOnly(values.cpf),
        phone: digitsOnly(values.phone),
      };
      if (onSubmitRegistration) {
        await onSubmitRegistration(cleaned);
      }
      setSuccess("Cadastro realizado com sucesso.");
      onSuccess?.(cleaned.email);
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    }
  }

  return (
    <>
      {apiError ? <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{apiError}</div> : null}
      {success ? <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p> : null}

      <form className="space-y-3" aria-labelledby="auth-dialog-title" onSubmit={handleSubmit(submitRegistration, (fieldErrors) => {
        const firstField = Object.keys(fieldErrors)[0];
        if (firstField) setFocus(firstField as keyof RegistrationValues);
      })} noValidate>
        {([
          { field: "name", label: "Nome completo", type: "text", placeholder: "Maria da Silva", autocomplete: "name" },
          { field: "email", label: "E-mail", type: "email", placeholder: "nome@email.com", autocomplete: "email" },
        ] as const).map(({ field, label, type, placeholder, autocomplete }) => (
          <div key={field}>
            <label htmlFor={`register-${field}`} className="mb-1 block text-xs font-medium">{label}</label>
            <input
              {...register(field)}
              id={`register-${field}`}
              type={type}
              autoComplete={autocomplete}
              inputMode={field === "email" ? "email" : "text"}
              placeholder={placeholder}
              aria-invalid={Boolean(errors[field])}
              aria-describedby={errors[field] ? `register-${field}-error` : undefined}
              className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive"
            />
            {errors[field] ? <p id={`register-${field}-error`} role="alert" className="mt-1 text-xs text-destructive">{errors[field]?.message}</p> : null}
          </div>
        ))}

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="cpf"
            render={({ field }) => (
              <div>
                <label htmlFor="register-cpf" className="mb-1 block text-xs font-medium">CPF</label>
                <MaskedInput
                  {...field}
                  ref={field.ref}
                  id="register-cpf"
                  mask={maskCpf}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="000.000.000-00"
                  aria-invalid={Boolean(errors.cpf)}
                  aria-describedby={errors.cpf ? "register-cpf-error" : undefined}
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive"
                />
                {errors.cpf ? <p id="register-cpf-error" role="alert" className="mt-1 text-xs text-destructive">{errors.cpf.message}</p> : null}
              </div>
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <div>
                <label htmlFor="register-phone" className="mb-1 block text-xs font-medium">Telefone</label>
                <MaskedInput
                  {...field}
                  ref={field.ref}
                  id="register-phone"
                  mask={maskPhone}
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(00) 00000-0000"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "register-phone-error" : undefined}
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive"
                />
                {errors.phone ? <p id="register-phone-error" role="alert" className="mt-1 text-xs text-destructive">{errors.phone.message}</p> : null}
              </div>
            )}
          />
        </div>

        {([
          { field: "password", label: "Senha", visible: passwordVisible, toggle: () => setPasswordVisible((value) => !value), autocomplete: "new-password" },
          { field: "passwordConfirmation", label: "Confirmar senha", visible: confirmationVisible, toggle: () => setConfirmationVisible((value) => !value), autocomplete: "new-password" },
        ] as const).map(({ field, label, visible, toggle, autocomplete }) => (
          <div key={field}>
            <label htmlFor={`register-${field}`} className="mb-1 block text-xs font-medium">{label}</label>
            <div className={`flex min-h-11 items-center rounded-xl border bg-white transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${errors[field] ? "border-destructive" : "border-border"}`}>
              <input
                {...register(field)}
                id={`register-${field}`}
                type={visible ? "text" : "password"}
                autoComplete={autocomplete}
                aria-invalid={Boolean(errors[field])}
                aria-describedby={errors[field] ? `register-${field}-error` : undefined}
                className="min-w-0 flex-1 rounded-l-xl bg-transparent px-3.5 py-3 text-sm outline-none"
              />
              <button type="button" aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`} aria-pressed={visible} onClick={toggle} className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
                {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
              </button>
            </div>
            {errors[field] ? <p id={`register-${field}-error`} role="alert" className="mt-1 text-xs text-destructive">{errors[field]?.message}</p> : null}
          </div>
        ))}

        <Button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-xl">
          {isSubmitting ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Criando conta...</> : "Criar conta"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Já tem uma conta? <button type="button" onClick={onClose} className="font-semibold text-primary underline-offset-4 hover:underline">Acessar conta</button>
      </p>
    </>
  );
}
