import Link from "next/link";
import {
  ArrowLeftRight,
  Bot,
  ReceiptText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  DashboardMoneyValue,
  DashboardValuesToggle,
} from "@/features/dashboard/DashboardValues";
import { dashboardMockData } from "@/features/dashboard/mockData";

const quickActions: {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    label: "Enviar Pix",
    description: "Transferências",
    href: "/pix",
    icon: ArrowLeftRight,
  },
  {
    label: "Consultar extrato",
    description: "Ver movimentações",
    href: "/extrato",
    icon: ReceiptText,
  },
  {
    label: "Segurança",
    description: "Proteja sua conta",
    href: "/seguranca",
    icon: ShieldCheck,
  },
  {
    label: "Assistente",
    description: "Tire suas dúvidas",
    href: "/assistente",
    icon: Bot,
  },
];

function QuickAction({
  label,
  description,
  href,
  icon: Icon,
}: (typeof quickActions)[number]) {
  const content = (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </>
  );
  const className =
    "flex min-h-16 items-center gap-3 rounded-xl bg-white px-4 py-3 transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="dashboard-title">
        <h1
          id="dashboard-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Olá, {dashboardMockData.customer.name}!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Dados e movimentações demonstrativos.
        </p>
      </section>

      <section aria-labelledby="account-card-title">
        <div className="rounded-2xl bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Sua conta digital
              </p>
              <h2 id="account-card-title" className="mt-1 text-lg font-semibold">
                Conta Jumper Guard
              </h2>
            </div>
            <DashboardValuesToggle />
          </div>

          <p className="mt-4 text-sm font-semibold tracking-wide text-muted-foreground">
            {dashboardMockData.account.maskedNumber}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-black/10 pt-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Saldo disponível
              </p>
              <p className="mt-1 text-lg font-semibold">
                <DashboardMoneyValue
                  value={dashboardMockData.account.availableBalance}
                />
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Aguardando verificação
              </p>
              <p className="mt-1 text-lg font-semibold">
                <DashboardMoneyValue
                  value={dashboardMockData.account.awaitingVerification}
                />
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-actions-title">
        <h2
          id="quick-actions-title"
          className="text-lg font-semibold tracking-tight"
        >
          Acessos rápidos
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quickActions.map((action) => (
            <QuickAction key={action.label} {...action} />
          ))}
        </div>
      </section>

      <section
        aria-label="Proteção e informações do Pix"
        className="grid gap-3 lg:grid-cols-2"
      >
        <article className="rounded-2xl bg-white p-5">
          <div>
            <h2 className="font-semibold">Pix com Pausa</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Reserve um momento para revisar os dados antes de concluir um
              Pix.
            </p>
            <Link
              href="/pix"
              className="mt-2 inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline"
            >
              Saiba mais
            </Link>
          </div>
        </article>
      </section>

      <section aria-labelledby="cash-flow-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="cash-flow-title"
            className="text-lg font-semibold tracking-tight"
          >
            Resumo financeiro
          </h2>
          <p className="text-sm text-muted-foreground">
            {dashboardMockData.cashFlow.periodLabel}
          </p>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl bg-white p-4">
            <p className="text-sm text-muted-foreground">Entradas</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-primary">
              <DashboardMoneyValue
                value={dashboardMockData.cashFlow.inflows}
              />
            </p>
          </article>
          <article className="rounded-xl bg-white p-4">
            <p className="text-sm text-muted-foreground">Saídas</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              <DashboardMoneyValue
                value={dashboardMockData.cashFlow.outflows}
              />
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="transactions-title">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="transactions-title"
              className="text-lg font-semibold tracking-tight"
            >
              Últimas movimentações
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Suas atividades recentes
            </p>
          </div>
          <Link
            href="/extrato"
            className="shrink-0 text-sm font-semibold text-primary hover:underline"
          >
            Ver extrato
          </Link>
        </div>
        <div className="mt-3 divide-y divide-black/10 rounded-2xl bg-white px-4 sm:px-6">
          {dashboardMockData.transactions.map((transaction) => {
            const incoming = transaction.type === "in";

            return (
              <article
                key={transaction.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">
                      {transaction.description}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {transaction.date} · {incoming ? "Entrada" : "Saída"}
                    </p>
                </div>
                <p className="shrink-0 text-sm font-semibold">
                  <DashboardMoneyValue
                    value={transaction.amount}
                    prefix={incoming ? "+" : "−"}
                  />
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
