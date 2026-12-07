import Link from "next/link";
import { Contact, Mail, Phone, WalletCards } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AccountBalanceCard } from "@/features/accounts/AccountBalanceCard";
import { accountMockData, type PixKeyType } from "@/mocks/accountMockData";

const pixKeyIcons: Record<PixKeyType, LucideIcon> = {
  CPF: Contact,
  "E-mail": Mail,
  Celular: Phone,
};

const accountFields = [
  { label: "Titular", value: accountMockData.customer.nomeCompleto },
  { label: "Instituição", value: accountMockData.demonstration.institution },
  { label: "Agência", value: accountMockData.demonstration.agency },
  { label: "Conta", value: accountMockData.account.numeroConta },
  { label: "Tipo", value: accountMockData.account.tipo },
  { label: "Status", value: accountMockData.account.status },
  {
    label: "Data de abertura",
    value: accountMockData.account.dataCriacao
      .slice(0, 10)
      .split("-")
      .reverse()
      .join("/"),
  },
];

export default function ContasPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="accounts-title">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="accounts-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Minhas contas
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Consulte os dados da sua conta digital e suas chaves Pix.
        </p>
      </section>

      <AccountBalanceCard />

      <div className="grid gap-5 lg:grid-cols-2">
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

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            {accountFields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">
                  {label}
                </dt>
                <dd
                  className={`mt-1 break-words text-sm font-semibold ${
                    label === "Status" ? "text-emerald-700" : "text-foreground"
                  }`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="pix-keys-title"
          className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="pix-keys-title"
                className="text-lg font-semibold tracking-tight"
              >
                Minhas chaves Pix
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Use qualquer uma delas para receber.
              </p>
            </div>
            <span className="rounded-full bg-complementary/25 px-3 py-1 text-xs font-semibold text-primary">
              Demonstração
            </span>
          </div>

          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            Dados demonstrativos; estas chaves não têm confirmação de cadastro.
          </p>

          <ul className="mt-4 space-y-3">
            {accountMockData.demonstration.pixKeys.map(({ type, value }) => {
              const Icon = pixKeyIcons[type];
              const keyValue =
                type === "E-mail" ? (
                  <Link
                    href={`mailto:${value}`}
                    className="break-all text-sm font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {value}
                  </Link>
                ) : (
                  <span className="text-sm font-semibold text-foreground">
                    {value}
                  </span>
                );

              return (
                <li
                  key={type}
                  className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface/70 p-3.5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {type}
                    </p>
                    <p className="mt-1">{keyValue}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
