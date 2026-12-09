import Link from "next/link";
import { AccountBalanceCard } from "@/features/accounts/AccountBalanceCard";
import { accountMockData } from "@/mocks/accountMockData";
import { DepositForm } from "@/features/depositos/components/DepositForm";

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
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="accounts-title">
        <h1
          id="accounts-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Minhas contas
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Dados da conta, depósito demonstrativo e chaves Pix.
        </p>
      </section>

      <AccountBalanceCard />
      <DepositForm />

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="account-details-title"
          className="rounded-2xl bg-white p-5 sm:p-6"
        >
          <h2 id="account-details-title" className="text-lg font-semibold">
            Dados da conta
          </h2>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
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
          className="rounded-2xl bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="pix-keys-title"
                className="text-lg font-semibold"
              >
                Minhas chaves Pix
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Use qualquer uma delas para receber.
              </p>
            </div>
            <span className="text-xs font-medium text-primary">
              Demonstração
            </span>
          </div>

          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            Dados demonstrativos; estas chaves não têm confirmação de cadastro.
          </p>

          <ul className="mt-4 divide-y divide-black/10">
            {accountMockData.demonstration.pixKeys.map(({ type, value }) => {
              const keyValue =
                type === "E-mail" ? (
                  <Link
                    href={`mailto:${value}`}
                    className="break-all text-sm font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {value}
                  </Link>
                ) : (
                  <span className="text-sm font-medium text-foreground">
                    {value}
                  </span>
                );

              return (
                <li
                  key={type}
                  className="flex min-w-0 items-center justify-between gap-3 py-3"
                >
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
