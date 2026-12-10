"use client";

import Link from "next/link";
import { CirclePause } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PixTransferFlow } from "@/features/pix/PixTransferFlow";
import type { PixRecentTransfer, TransacaoPix } from "@/mocks/pixMockData";
import { saveLocalPixTransfer } from "@/features/pix/pixLocalTransfers";

export function PixTransferExperience() {
  function updateRecentTransfer(
    transaction: TransacaoPix,
    recipientName: string,
  ) {
    const updatedTransfer: PixRecentTransfer = {
      ...transaction,
      destinatarioNome: recipientName,
      direcao: "ENVIADO",
    };

    saveLocalPixTransfer(updatedTransfer);
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl min-w-0 gap-6">
      <PixTransferFlow onTransferChange={updateRecentTransfer} />
      <article className="rounded-3xl border border-[#d9d08a] bg-[#e8de88]/20 p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#716715]">
            <CirclePause aria-hidden="true" className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight">
              Pix com Pausa
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Mais segurança para você confirmar transações suspeitas.
            </p>
            <Link
              href="/configuracoes"
              className={buttonVariants({
                variant: "outline",
                className: "mt-4 min-h-10 rounded-xl",
              })}
            >
              Saiba mais
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
