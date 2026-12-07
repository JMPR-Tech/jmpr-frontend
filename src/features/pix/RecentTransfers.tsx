import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock3,
  ReceiptText,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import type { PixRecentTransfer } from "@/mocks/pixMockData";

export function RecentTransfers({
  transfers,
}: {
  transfers: PixRecentTransfer[];
}) {
  return (
    <section aria-labelledby="recent-pix-title">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            id="recent-pix-title"
            className="text-lg font-semibold tracking-tight"
          >
            Últimas transferências
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Movimentações Pix demonstrativas.
          </p>
        </div>
        <Link
          href="/extrato"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ReceiptText aria-hidden="true" className="size-4" />
          Ver todas
        </Link>
      </div>

      <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white px-4 shadow-sm sm:px-6">
        {transfers.map((transfer) => {
          const incoming = transfer.direcao === "RECEBIDO";

          return (
            <li
              key={transfer.id}
              className="flex min-w-0 items-center justify-between gap-3 py-4 sm:gap-5"
            >
              <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    incoming
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-surface text-muted-foreground"
                  }`}
                >
                  {incoming ? (
                    <ArrowDownLeft aria-hidden="true" className="size-5" />
                  ) : (
                    <ArrowUpRight aria-hidden="true" className="size-5" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {transfer.destinatarioNome}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                    <span>Pix {incoming ? "recebido" : "enviado"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateTime(transfer.dataHoraSolicitacao)}</span>
                    {transfer.status === "AGUARDANDO_CONFIRMACAO" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                        <Clock3 aria-hidden="true" className="size-3" />
                        Aguardando confirmação
                      </span>
                    ) : null}
                  </span>
                </span>
              </span>
              <span
                className={`shrink-0 text-right text-sm font-semibold ${
                  incoming ? "text-emerald-700" : "text-foreground"
                }`}
              >
                {incoming ? "+" : "−"}
                {formatCurrency(transfer.valor)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
