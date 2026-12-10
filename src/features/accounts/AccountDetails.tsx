"use client";

import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { WalletCards } from "lucide-react";

function getAccountType(value: string | undefined) {
  if (value === "CORRENTE") {
    return "Corrente";
  }
  if (value === "POUPANCA") {
    return "Poupança";
  }
  return "Não informado pela API";
}

function getAccountStatus(value: string | undefined) {
  if (value === "ATIVA") {
    return "Ativa";
  }
  if (value === "BLOQUEADA") {
    return "Bloqueada";
  }
  if (value === "ENCERRADA") {
    return "Encerrada";
  }
  return "Não informado pela API";
}

function formatCreationDate(value: string | undefined) {
  if (!value) {
    return "Não informada pela API";
  }

  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "Data indisponível";
  }

  return date.split("-").reverse().join("/");
}

export function AccountDetails() {
  const {
    customer,
    customerStatus,
    customerError,
    account,
    accountStatus,
    accountError,
    refresh,
  } = useCustomerAccount();

  let loadingMessage = "";
  if (accountStatus === "loading") {
    loadingMessage = "Carregando dados da conta...";
  } else if (accountStatus === "missing-id") {
    loadingMessage =
      "Não há um cliente identificado nesta sessão. Cadastre-se para consultar uma conta.";
  } else if (accountStatus === "not-found") {
    loadingMessage = "Não foi encontrada uma conta vinculada a este cliente.";
  } else if (accountStatus === "error") {
    loadingMessage = accountError ?? "Não foi possível carregar a conta.";
  }

  const accountFields = [
    {
      label: "Titular",
      value:
        account?.nomeCliente ??
        customer?.nomeCompleto ??
        "Não informado pela API",
    },
    { label: "Instituição", value: "Não informada pela API" },
    { label: "Agência", value: "Não informada pela API" },
    {
      label: "Conta",
      value: account?.numeroConta ?? "Não informada pela API",
    },
    { label: "Tipo", value: getAccountType(account?.tipo) },
    { label: "Status", value: getAccountStatus(account?.status) },
    {
      label: "Data de abertura",
      value: formatCreationDate(account?.dataCriacao),
    },
  ];

  return (
    <section
      aria-labelledby="account-details-title"
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <WalletCards aria-hidden="true" className="size-5" />
        </span>
        <h2
          id="account-details-title"
          className="text-lg font-semibold tracking-tight"
        >
          Dados da conta
        </h2>
      </div>

      {loadingMessage ? (
        <div
          className="mt-5 rounded-xl border border-border bg-background px-4 py-3"
          role={accountStatus === "error" ? "alert" : "status"}
        >
          <p className="text-sm text-muted-foreground">{loadingMessage}</p>
          {accountStatus === "error" ? (
            <button
              type="button"
              onClick={refresh}
              className="mt-2 min-h-9 text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tentar novamente
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {customerStatus === "not-found" || customerStatus === "error" ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {customerError ??
                "Os dados cadastrais do cliente estão indisponíveis."}
              <button
                type="button"
                onClick={refresh}
                className="ml-3 min-h-9 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tentar novamente
              </button>
            </div>
          ) : null}
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            {accountFields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">
                  {label}
                </dt>
                <dd
                  className={`mt-1 break-words text-sm font-semibold ${
                    label === "Status" && account?.status === "ATIVA"
                      ? "text-emerald-700"
                      : "text-foreground"
                  }`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
