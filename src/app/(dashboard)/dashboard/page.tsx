import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Bot,
  PauseCircle,
  ReceiptText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { DashboardAccountSummary } from "@/features/dashboard/DashboardAccountSummary";
import { DashboardMovements } from "@/features/dashboard/DashboardMovements";
import { DashboardWelcome } from "@/features/dashboard/DashboardWelcome";
import { DepositQuickAction } from "@/features/dashboard/DepositQuickAction";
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
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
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

  return (
    <Link href={href} className={quickActionClassName}>
      {content}
    </Link>
  );
}

const quickActionClassName =
  "flex min-h-[76px] items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-colors hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-4 sm:p-4";

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 sm:space-y-8">
      <DashboardWelcome />

      <DashboardAccountSummary
        awaitingVerification={
          dashboardMockData.account.awaitingVerification
        }
      />

      <section aria-labelledby="quick-actions-title">
        <h2
          id="quick-actions-title"
          className="text-lg font-semibold tracking-tight"
        >
          Acessos rápidos
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {quickActions.map((action) => (
            <QuickAction key={action.label} {...action} />
          ))}
          <DepositQuickAction className={quickActionClassName} />
        </div>
      </section>

      <section
        aria-label="Proteção e informações do Pix"
        className="grid gap-3"
      >
        <article
          role="note"
          className="flex flex-col gap-4 rounded-2xl border border-[#d9d08a] bg-[#e8de88]/25 p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/70 text-primary">
            <PauseCircle aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Pix com Pausa</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Reserve um momento para revisar os dados antes de concluir um
              Pix.
            </p>
          </div>
          <Link
            href="/pix"
            className="inline-flex min-h-10 shrink-0 items-center justify-center self-start rounded-xl border border-primary/20 bg-white/70 px-4 text-sm font-semibold text-primary transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
          >
            Saiba mais
          </Link>
        </article>
      </section>

      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Carregando movimentações...
          </p>
        }
      >
        <DashboardMovements />
      </Suspense>
    </div>
  );
}
