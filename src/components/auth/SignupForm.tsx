"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Eye,
  EyeOff,
  ShieldCheck,
  CirclePause,
  UserRoundCheck,
} from "lucide-react";
import { Brand } from "@/components/layout/Brand";
import { Button } from "@/components/ui/button";
import { saveCurrentClientId } from "@/lib/currentClient";
import { cadastrarCliente } from "@/services/clienteService";
import { getApiErrorMessage } from "@/lib/api";
import {
  PASSWORD_LENGTH,
  PASSWORD_RULE_MESSAGE,
  isValidPassword,
  sanitizePassword,
} from "@/lib/validacoes";

type SignupFields = {
  fullName: string;
  cpf: string;
  birthDate: string;
  email: string;
  phone: string;
  postalCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  password: string;
  passwordConfirmation: string;
};

type SignupField = keyof SignupFields;
type SignupErrors = Partial<Record<SignupField, string>>;

const initialFields: SignupFields = {
  fullName: "",
  cpf: "",
  birthDate: "",
  email: "",
  phone: "",
  postalCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  password: "",
  passwordConfirmation: "",
};

const fieldOrder: SignupField[] = [
  "fullName",
  "cpf",
  "birthDate",
  "email",
  "phone",
  "postalCode",
  "street",
  "number",
  "complement",
  "neighborhood",
  "city",
  "state",
  "password",
  "passwordConfirmation",
];

const validStates = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]);

const benefits = [
  {
    icon: BadgeCheck,
    title: "Análise de risco em tempo real",
    description: "Cada Pix é verificado antes de sair da sua conta.",
  },
  {
    icon: CirclePause,
    title: "Pix com Pausa",
    description: "Transações suspeitas esperam a sua confirmação.",
  },
  {
    icon: UserRoundCheck,
    title: "Você no controle",
    description: "Cancele ou prossiga com clareza sobre cada alerta.",
  },
];

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function formatCpf(value: string) {
  const digits = digitsOnly(value).slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatBirthDate(value: string) {
  const digits = digitsOnly(value).slice(0, 8);
  return digits
    .replace(/^(\d{2})(\d)/, "$1/$2")
    .replace(/^(\d{2})\/(\d{2})(\d)/, "$1/$2/$3");
}

function formatPhone(value: string) {
  const digits = digitsOnly(value).slice(0, 11);
  if (digits.length <= 2) {
    return digits ? `(${digits}` : "";
  }
  const subscriber = digits.slice(2);
  if (subscriber.length <= 4) {
    return `(${digits.slice(0, 2)}) ${subscriber}`;
  }
  const subscriberDigits = digits.length > 10 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${subscriber.slice(0, subscriberDigits)}-${subscriber.slice(subscriberDigits)}`;
}

function formatPostalCode(value: string) {
  const digits = digitsOnly(value).slice(0, 8);
  return digits.length > 5
    ? `${digits.slice(0, 5)}-${digits.slice(5)}`
    : digits;
}

function isValidCpf(value: string) {
  const cpf = digitsOnly(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  const calculateDigit = (length: number) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) {
      sum += Number(cpf[index]) * (length + 1 - index);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return (
    calculateDigit(9) === Number(cpf[9]) &&
    calculateDigit(10) === Number(cpf[10])
  );
}

function isValidBirthDate(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    return false;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function formatBirthDateForApi(value: string) {
  return `${value.slice(6)}-${value.slice(3, 5)}-${value.slice(0, 2)}`;
}

function formatAddress(fields: SignupFields) {
  const streetLine = [
    fields.street.trim(),
    fields.number.trim() ? `nº ${fields.number.trim()}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  const cityAndState = [fields.city.trim(), fields.state.trim()]
    .filter(Boolean)
    .join(" - ");

  return [
    streetLine,
    fields.complement.trim(),
    fields.neighborhood.trim(),
    cityAndState,
    fields.postalCode.trim() ? `CEP ${fields.postalCode.trim()}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

function validateFields(fields: SignupFields): SignupErrors {
  const errors: SignupErrors = {};
  const requiredFields: SignupField[] = [
    "fullName",
    "cpf",
    "birthDate",
    "email",
    "phone",
    "password",
    "passwordConfirmation",
  ];

  for (const field of requiredFields) {
    if (!fields[field].trim()) {
      errors[field] = "Este campo é obrigatório.";
    }
  }

  if (fields.cpf && !isValidCpf(fields.cpf)) {
    errors.cpf = "Informe um CPF válido.";
  }
  if (fields.birthDate && !isValidBirthDate(fields.birthDate)) {
    errors.birthDate = "Informe uma data válida no formato dd/mm/aaaa.";
  }
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = "Informe um e-mail válido.";
  }
  if (
    fields.phone &&
    ![10, 11].includes(digitsOnly(fields.phone).length)
  ) {
    errors.phone = "Informe um telefone com DDD válido.";
  }
  if (fields.postalCode && digitsOnly(fields.postalCode).length !== 8) {
    errors.postalCode = "Informe um CEP válido.";
  }
  if (fields.state && !validStates.has(fields.state.toUpperCase())) {
    errors.state = "Informe uma UF válida.";
  }
  if (fields.password && !isValidPassword(fields.password)) {
    errors.password = PASSWORD_RULE_MESSAGE;
  }
  if (
    fields.passwordConfirmation &&
    fields.passwordConfirmation !== fields.password
  ) {
    errors.passwordConfirmation = "As senhas não coincidem.";
  }

  return errors;
}

export function SignupForm() {
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const fieldRefs = useRef<Partial<Record<SignupField, HTMLInputElement | null>>>(
    {},
  );

  function updateField(field: SignupField, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "password" && fields.passwordConfirmation
        ? {
            passwordConfirmation:
              value === fields.passwordConfirmation
                ? undefined
                : "As senhas não coincidem.",
          }
        : {}),
      ...(field === "passwordConfirmation" && value === fields.password
        ? { passwordConfirmation: undefined }
        : {}),
    }));
    setSuccessMessage("");
    setSubmissionError("");
  }

  async function submitSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInProgress.current) {
      return;
    }

    const nextErrors = validateFields(fields);
    setErrors(nextErrors);
    setSuccessMessage("");
    setSubmissionError("");

    const firstInvalidField = fieldOrder.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      fieldRefs.current[firstInvalidField]?.focus();
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      const endereco = formatAddress(fields);
      const customer = await cadastrarCliente({
        nomeCompleto: fields.fullName.trim(),
        cpf: digitsOnly(fields.cpf),
        email: fields.email.trim(),
        telefone: digitsOnly(fields.phone),
        dataNascimento: formatBirthDateForApi(fields.birthDate),
        senha: fields.password,
        ...(endereco ? { endereco } : {}),
      });
      const hasSessionClientId = saveCurrentClientId(customer.id);

      setFields(initialFields);
      setErrors({});
      setSuccessMessage(
        hasSessionClientId
          ? "Cadastro concluído. Você já pode entrar com seu e-mail e senha."
          : "Cadastro concluído, mas a API não retornou um identificador para carregar seus dados nesta sessão.",
      );
    } catch (error: unknown) {
      setSubmissionError(getApiErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  function renderField({
    field,
    label,
    placeholder,
    type = "text",
    autoComplete,
    inputMode,
    maxLength,
    format,
    className = "",
  }: {
    field: SignupField;
    label: string;
    placeholder?: string;
    type?: string;
    autoComplete?: string;
    inputMode?: "text" | "email" | "tel" | "numeric";
    maxLength?: number;
    format?: (value: string) => string;
    className?: string;
  }) {
    const error = errors[field];
    const id = `signup-${field}`;

    return (
      <div className={`min-w-0 ${className}`}>
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-foreground"
        >
          {label}
        </label>
        <input
          ref={(element) => {
            fieldRefs.current[field] = element;
          }}
          id={id}
          name={field}
          type={type}
          value={fields[field]}
          onChange={(event) =>
            updateField(
              field,
              format ? format(event.target.value) : event.target.value,
            )
          }
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
        />
        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="mt-1.5 text-xs leading-4 text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  function renderPasswordField(field: "password" | "passwordConfirmation") {
    const isPassword = field === "password";
    const visible = isPassword ? passwordVisible : confirmationVisible;
    const label = isPassword ? "Senha" : "Confirmação de senha";
    const error = errors[field];
    const id = `signup-${field}`;

    return (
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-foreground"
        >
          {label}
        </label>
        <div
          className={`flex min-h-11 items-center rounded-xl border bg-white transition focus-within:ring-2 focus-within:ring-ring ${
            error ? "border-destructive" : "border-border"
          }`}
        >
          <input
            ref={(element) => {
              fieldRefs.current[field] = element;
            }}
            id={id}
            name={field}
            type={visible ? "text" : "password"}
            value={fields[field]}
            onChange={(event) =>
              updateField(field, sanitizePassword(event.target.value))
            }
            autoComplete="new-password"
            inputMode="numeric"
            maxLength={PASSWORD_LENGTH}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${id}-error`
                : isPassword
                  ? "signup-password-help"
                  : undefined
            }
            className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm outline-none"
          />
          <button
            type="button"
            aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
            aria-pressed={visible}
            onClick={() =>
              isPassword
                ? setPasswordVisible((current) => !current)
                : setConfirmationVisible((current) => !current)
            }
            className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {visible ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        {isPassword && !error ? (
          <p
            id="signup-password-help"
            className="mt-1.5 text-xs leading-4 text-muted-foreground"
          >
            Exatamente 8 dígitos, somente números.
          </p>
        ) : null}
        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="mt-1.5 text-xs leading-4 text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background">
      <div className="grid min-h-svh grid-cols-1 lg:h-svh lg:grid-cols-2">
        <aside className="relative order-2 isolate flex min-h-80 flex-col overflow-hidden bg-gradient-to-br from-[#183c3b] via-primary to-[#155e5d] px-6 py-8 text-white sm:px-10 lg:order-1 lg:min-h-0 lg:px-12 lg:py-10 xl:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-36 -right-32 -z-10 size-[30rem] rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-16 -z-10 size-[22rem] rounded-full border border-white/10"
          />
          <Link
            href="/login"
            aria-label="Jumper Guard - página de login"
            className="hidden w-fit rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:inline-flex"
          >
            <Brand className="[&>span:last-child]:text-white [&>span:last-child>span]:text-cta" />
          </Link>

          <div className="my-auto max-w-xl py-10 lg:py-14">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-cta">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </div>
            <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
              Seu Pix com uma pausa para pensar.
            </h2>
            <ul className="mt-8 space-y-5">
              {benefits.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cta">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold sm:text-base">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-white/75">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 right-10 hidden text-white/10 lg:block xl:right-16"
          >
            <ShieldCheck className="size-40" strokeWidth={0.8} />
          </div>
          <p className="relative mt-auto text-xs leading-5 text-white/70">
            Plataforma simulada, sem movimentação de dinheiro real.
          </p>
        </aside>

        <main className="order-1 flex min-w-0 items-start justify-center bg-background px-4 py-6 sm:px-8 sm:py-8 lg:order-2 lg:h-svh lg:overflow-y-auto lg:px-8 lg:py-10 xl:px-14">
          <div className="my-auto w-full max-w-2xl lg:my-auto">
            <Link
              href="/login"
              aria-label="Jumper Guard - página de login"
              className="mb-6 inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <Brand />
            </Link>
            <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7 xl:p-9">
              <p className="text-sm font-semibold text-primary">
                Cadastro seguro
              </p>
              <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                Crie sua conta
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                Leva menos de dois minutos.
              </p>

              <form
                className="mt-6 space-y-4"
                noValidate
                onSubmit={submitSignup}
                aria-busy={isSubmitting}
              >
                {renderField({
                  field: "fullName",
                  label: "Nome completo",
                  placeholder: "Como no seu documento",
                  autoComplete: "name",
                  className: "w-full",
                })}

                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  {renderField({
                    field: "cpf",
                    label: "CPF",
                    placeholder: "000.000.000-00",
                    inputMode: "numeric",
                    autoComplete: "off",
                    maxLength: 14,
                    format: formatCpf,
                  })}
                  {renderField({
                    field: "birthDate",
                    label: "Data de nascimento",
                    placeholder: "dd/mm/aaaa",
                    inputMode: "numeric",
                    autoComplete: "bday",
                    maxLength: 10,
                    format: formatBirthDate,
                  })}
                </div>

                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  {renderField({
                    field: "email",
                    label: "E-mail",
                    placeholder: "voce@email.com",
                    type: "email",
                    inputMode: "email",
                    autoComplete: "email",
                  })}
                  {renderField({
                    field: "phone",
                    label: "Telefone",
                    placeholder: "(00) 00000-0000",
                    inputMode: "tel",
                    autoComplete: "tel",
                    maxLength: 15,
                    format: formatPhone,
                  })}
                </div>

                <fieldset className="min-w-0 border-0 p-0">
                  <legend className="mb-3 text-sm font-semibold">
                    Endereço
                  </legend>
                  <div className="grid min-w-0 gap-4 sm:grid-cols-6">
                    {renderField({
                      field: "postalCode",
                      label: "CEP",
                      placeholder: "00000-000",
                      inputMode: "numeric",
                      autoComplete: "postal-code",
                      maxLength: 9,
                      format: formatPostalCode,
                      className: "sm:col-span-2",
                    })}
                    {renderField({
                      field: "number",
                      label: "Número",
                      placeholder: "Nº",
                      autoComplete: "address-line2",
                      className: "sm:col-span-2",
                    })}
                    {renderField({
                      field: "state",
                      label: "Estado (UF)",
                      placeholder: "UF",
                      autoComplete: "address-level1",
                      maxLength: 2,
                      format: (value) => value.replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase(),
                      className: "sm:col-span-2",
                    })}
                    {renderField({
                      field: "street",
                      label: "Logradouro",
                      placeholder: "Rua, avenida...",
                      autoComplete: "address-line1",
                      className: "sm:col-span-4",
                    })}
                    {renderField({
                      field: "complement",
                      label: "Complemento (opcional)",
                      placeholder: "Apartamento, bloco...",
                      autoComplete: "address-line2",
                      className: "sm:col-span-2",
                    })}
                    {renderField({
                      field: "neighborhood",
                      label: "Bairro",
                      autoComplete: "address-level3",
                      className: "sm:col-span-2",
                    })}
                    {renderField({
                      field: "city",
                      label: "Cidade",
                      autoComplete: "address-level2",
                      className: "sm:col-span-4",
                    })}
                  </div>
                </fieldset>

                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  {renderPasswordField("password")}
                  {renderPasswordField("passwordConfirmation")}
                </div>

                {successMessage ? (
                  <p
                    role="status"
                    className="rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-3 text-sm leading-5 text-foreground"
                  >
                    {successMessage}
                  </p>
                ) : null}
                {submissionError ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
                  >
                    {submissionError}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-12 w-full rounded-xl bg-cta font-semibold text-foreground hover:bg-cta/80"
                >
                  {isSubmitting ? "Criando conta..." : "Criar conta"}
                </Button>
              </form>

              <p className="mt-5 text-center text-sm text-muted-foreground">
                Já tem conta?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Voltar ao login
                </Link>
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
