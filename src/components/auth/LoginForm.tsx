"use client";

import { Suspense, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { SessionExpiredNotice } from "@/components/auth/SessionExpiredNotice";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { saveCurrentClientId } from "@/lib/currentClient";
import {
  PASSWORD_RULE_MESSAGE,
  isValidPassword,
} from "@/lib/validacoes";
import { entrar } from "@/services/authService";

type LoginErrors = {
  email?: string;
  password?: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<LoginErrors>({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [notice, setNotice] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  function clearFieldState(field: keyof LoginErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
    setLoginError("");
  }

  async function submitLogin() {
    if (isSubmitting) {
      return;
    }

    const email = (emailInputRef.current?.value ?? "").trim();
    const password = passwordInputRef.current?.value ?? "";
    const nextErrors: LoginErrors = {};

    if (!emailPattern.test(email)) {
      nextErrors.email = "Informe um e-mail válido.";
    }

    if (!isValidPassword(password)) {
      nextErrors.password = PASSWORD_RULE_MESSAGE;
    }

    setErrors(nextErrors);
    setNotice("");
    setLoginError("");

    if (nextErrors.email) {
      emailInputRef.current?.focus();
      return;
    }

    if (nextErrors.password) {
      passwordInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const cliente = await entrar({ email, senha: password });
      if (!saveCurrentClientId(cliente.id)) {
        setLoginError(
          "Não foi possível carregar seus dados. Tente entrar novamente.",
        );
        return;
      }

      if (passwordInputRef.current) {
        passwordInputRef.current.value = "";
      }
      router.push("/dashboard");
    } catch (error: unknown) {
      setLoginError(getApiErrorMessage(error));
      passwordInputRef.current?.focus();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFieldKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void submitLogin();
    }
  }

  return (
    <>
      <p className="text-sm font-semibold text-primary">
        Sua vida financeira com mais segurança.
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        <span id="login-title">Bem-vindo de volta!</span>
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Acesse sua conta para continuar.
      </p>

      <Suspense fallback={null}>
        <SessionExpiredNotice />
      </Suspense>

      <div
        role="form"
        aria-labelledby="login-title"
        className="mt-7 space-y-5"
      >
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium"
          >
            E-mail
          </label>
          <input
            ref={emailInputRef}
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="Digite seu e-mail"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            onKeyDown={handleFieldKeyDown}
            onChange={() => clearFieldState("email")}
            className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
          />
          {errors.email ? (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs text-destructive"
            >
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-medium"
          >
            Senha
          </label>
          <div
            className={`flex min-h-11 items-center rounded-xl border bg-white transition focus-within:ring-2 focus-within:ring-ring ${
              errors.password ? "border-destructive" : "border-border"
            }`}
          >
            <input
              ref={passwordInputRef}
              id="login-password"
              name="password"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Digite sua senha"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              onKeyDown={handleFieldKeyDown}
              onChange={() => clearFieldState("password")}
              className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/80"
            />
            <button
              type="button"
              aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={passwordVisible}
              onClick={() => setPasswordVisible((visible) => !visible)}
              className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {passwordVisible ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-xs text-destructive"
            >
              {errors.password}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <label className="inline-flex min-h-8 cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 rounded border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring"
            />
            Lembrar de mim
          </label>
          <button
            type="button"
            onClick={() => {
              setNotice(
                "A senha será enviada no seu e-mail.",
              );
            }}
            className="min-h-8 text-left text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Esqueci minha senha
          </button>
        </div>

        {notice ? (
          <p
            role="status"
            className="rounded-xl border border-border bg-background px-3.5 py-3 text-sm leading-5 text-muted-foreground"
          >
            {notice}
          </p>
        ) : null}

        {loginError ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
          >
            {loginError}
          </p>
        ) : null}

        <Button
          type="button"
          onClick={() => void submitLogin()}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="min-h-12 w-full rounded-xl"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </>
  );
}
