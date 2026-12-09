"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginValues } from "@/features/auth/schemas/login.schema";
import { normalizeApiError } from "@/lib/api-error";
import { Brand } from "@/components/layout/Brand";
import { AuthDialog } from "@/components/ui/auth-dialog";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

type LoginFormProps = {
  onSubmitLogin?: (values: LoginValues) => Promise<void> | void;
};

export function LoginForm({ onSubmitLogin }: LoginFormProps = {}) {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [apiError, setApiError] = useState("");
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState("");
  const createAccountRef = useRef<HTMLButtonElement>(null);
  const {
    register,
    handleSubmit,
    setFocus,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  async function submitLogin(values: LoginValues) {
    setApiError("");
    try {
      if (onSubmitLogin) {
        await onSubmitLogin(values);
      } else {
        await Promise.resolve();
        router.push("/dashboard");
      }
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    }
  }

  return (
    <>
      <div className="mb-6 flex justify-center">
        <Brand compact />
      </div>
      {registrationSuccess ? (
        <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
          {registrationSuccess}
        </p>
      ) : null}
      <h1 id="login-title" className="text-2xl font-semibold tracking-tight">
        Entrar
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Use seu e-mail e senha para continuar.
      </p>

      <form
        className="mt-6 space-y-4"
        aria-labelledby="login-title"
        onSubmit={handleSubmit(submitLogin, ({ email, password }) => {
          if (email) setFocus("email");
          else if (password) setFocus("password");
        })}
        noValidate
      >
        {apiError ? (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {apiError}
          </div>
        ) : null}

        <div>
          <label htmlFor="login-email" className="mb-1 block text-xs font-medium">E-mail</label>
          <input
            {...register("email")}
            id="login-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nome@email.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive"
          />
          {errors.email ? <p id="login-email-error" role="alert" className="mt-1 text-xs text-destructive">{errors.email.message}</p> : null}
        </div>

        <div>
          <label htmlFor="login-password" className="mb-1 block text-xs font-medium">Senha</label>
          <div className={`flex min-h-11 items-center rounded-xl border bg-white transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${errors.password ? "border-destructive" : "border-border"}`}>
            <input
              {...register("password")}
              id="login-password"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              inputMode="numeric"
              maxLength={8}
              placeholder="8 dígitos"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              className="min-w-0 flex-1 rounded-l-xl bg-transparent px-3.5 py-3 text-sm outline-none"
            />
            <button type="button" aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)} className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
              {passwordVisible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
            </button>
          </div>
          {errors.password ? <p id="login-password-error" role="alert" className="mt-1 text-xs text-destructive">{errors.password.message}</p> : null}
        </div>

        <Button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-xl">
          {isSubmitting ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Entrando...</> : "Entrar"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <button
          ref={createAccountRef}
          type="button"
          onClick={() => setRegistrationOpen(true)}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Criar conta
        </button>
      </p>

      <AuthDialog
        open={registrationOpen}
        onOpenChange={setRegistrationOpen}
        returnFocusRef={createAccountRef}
        title="Crie sua conta"
        description="Preencha seus dados para começar."
      >
        <RegisterForm
          onClose={() => setRegistrationOpen(false)}
          onSuccess={(email) => {
            setValue("email", email);
            setRegistrationSuccess("Cadastro realizado com sucesso.");
            setRegistrationOpen(false);
          }}
        />
      </AuthDialog>
    </>
  );
}
