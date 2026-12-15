"use client";

import { Contact, Mail, Phone, type LucideIcon } from "lucide-react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { digitsOnly, formatPhone } from "@/lib/validacoes";

type PixKey = {
  label: string;
  value: string;
  icon: LucideIcon;
};

// Mostra só os 6 dígitos do meio, como nos comprovantes de Pix.
function maskCpf(value: string) {
  const digits = digitsOnly(value);
  if (digits.length !== 11) {
    return "CPF cadastrado";
  }

  return `•••.${digits.slice(3, 6)}.${digits.slice(6, 9)}-••`;
}

// O backend encontra o destinatário do Pix pelo CPF, e-mail ou celular do
// cadastro; por isso as chaves da cliente são esses mesmos dados.
function getPixKeys(customer: {
  cpf?: string;
  email?: string;
  telefone?: string;
}): PixKey[] {
  const keys: PixKey[] = [];
  if (customer.cpf) {
    keys.push({ label: "CPF", value: maskCpf(customer.cpf), icon: Contact });
  }
  if (customer.email) {
    keys.push({ label: "E-mail", value: customer.email, icon: Mail });
  }
  if (customer.telefone) {
    keys.push({
      label: "Celular",
      value: formatPhone(customer.telefone),
      icon: Phone,
    });
  }
  return keys;
}

export function PixKeysCard() {
  const { customer, customerStatus, customerError } = useCustomerAccount();
  const keys = customer ? getPixKeys(customer) : [];

  let message = "";
  if (customerStatus === "loading") {
    message = "Carregando chaves Pix...";
  } else if (customerStatus !== "ready") {
    message = customerError ?? "Não foi possível carregar as chaves Pix.";
  } else if (keys.length === 0) {
    message = "Nenhuma chave Pix encontrada no seu cadastro.";
  }

  return (
    <section
      aria-labelledby="pix-keys-title"
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
    >
      <h2 id="pix-keys-title" className="text-lg font-semibold tracking-tight">
        Minhas chaves Pix
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Para receber um Pix, informe uma das chaves do seu cadastro.
      </p>

      {message ? (
        <p
          role={customerStatus === "loading" ? "status" : undefined}
          className="mt-4 text-sm text-muted-foreground"
        >
          {message}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {keys.map(({ label, value, icon: Icon }) => (
            <li
              key={label}
              className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface/70 p-3.5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {label}
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-foreground">
                  {value}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
