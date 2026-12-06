import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bot,
  PauseCircle,
  ReceiptText,
  ShieldCheck,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { dashboardMockData } from "@/features/dashboard/mockData";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

const quickActions: {
  label: string;
  description: string;
  href: string | null;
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
    href: null,
    icon: ShieldCheck,
  },
  {
    label: "Assistente",
    description: "Tire suas dúvidas",
    href: null,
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
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          href
            ? "bg-primary/10 text-primary"
            : "bg-surface text-muted-foreground"
        }`}
      >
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
  const className = `flex min-h-[76px] items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-colors sm:gap-4 sm:p-4 ${
    href
      ? "hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      : "pointer-events-none cursor-not-allowed opacity-50"
  }`;

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div aria-disabled="true" className={className}>
      {content}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 sm:space-y-8">
      <section aria-labelledby="dashboard-title">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="dashboard-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Olá, {dashboardMockData.customer.name}!{" "}
          <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Suas transações com mais segurança.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Dados e movimentações demonstrativos.
        </p>
      </section>

      <section aria-labelledby="account-card-title">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#183c3b] p-5 text-primary-foreground shadow-lg shadow-primary/15 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/75">
                Sua conta digital
              </p>
              <h2
                id="account-card-title"
                className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Conta Jumper Guard
              </h2>
            </div>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:size-12">
              <WalletCards aria-hidden="true" className="size-6" />
            </span>
          </div>

          <p className="mt-5 text-sm font-semibold tracking-[0.12em] text-white/85">
            {dashboardMockData.account.maskedNumber}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="text-xs font-medium text-white/70">
                Saldo disponível
              </p>
              <p className="mt-1 text-lg font-semibold sm:text-2xl">
                {formatCurrency(dashboardMockData.account.availableBalance)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-white/70">
                Aguardando verificação
              </p>
              <p className="mt-1 text-lg font-semibold sm:text-2xl">
                {formatCurrency(
                  dashboardMockData.account.awaitingVerification,
                )}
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
        <article className="flex items-start gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:p-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-semibold">Proteção de Transações</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Este recurso estará disponível em uma próxima etapa.
            </p>
          </div>
        </article>

        <article className="flex items-start gap-4 rounded-2xl border border-[#d9d08a] bg-[#e8de88]/25 p-5 sm:p-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/70 text-primary">
            <PauseCircle aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-semibold">Pix com Pausa</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Reserve um momento para revisar os dados antes de concluir um
              Pix.
            </p>
            <Link
              href="/pix"
              className="mt-3 inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:underline"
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
          <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <ArrowDownLeft aria-hidden="true" className="size-5" />
              </span>
              <p className="text-sm font-medium text-muted-foreground">
                Entradas
              </p>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-emerald-700">
              {formatCurrency(dashboardMockData.cashFlow.inflows)}
            </p>
          </article>
          <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-700">
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </span>
              <p className="text-sm font-medium text-muted-foreground">
                Saídas
              </p>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-rose-700">
              {formatCurrency(dashboardMockData.cashFlow.outflows)}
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
        <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-background px-4 sm:px-6">
          {dashboardMockData.transactions.map((transaction) => {
            const incoming = transaction.type === "in";

            return (
              <article
                key={transaction.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                      incoming
                        ? "bg-emerald-500/10 text-emerald-700"
                        : "bg-surface text-muted-foreground"
                    }`}
                  >
                    {incoming ? (
                      <ArrowDownLeft
                        aria-hidden="true"
                        className="size-5"
                      />
                    ) : (
                      <ArrowUpRight aria-hidden="true" className="size-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">
                      {transaction.description}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {transaction.date} · {incoming ? "Entrada" : "Saída"}
                    </p>
                  </div>
                </div>
                <p
                  className={`shrink-0 text-sm font-semibold ${
                    incoming ? "text-emerald-700" : "text-foreground"
                  }`}
                >
                  {incoming ? "+" : "−"}
                  {formatCurrency(transaction.amount)}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
