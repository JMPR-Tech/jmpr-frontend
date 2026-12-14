"use client";

import { useState } from "react";
import { Landmark } from "lucide-react";
import { DepositDialog } from "@/features/accounts/DepositDialog";

export function DepositQuickAction({ className }: { className: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${className} w-full text-left`}
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Landmark aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">Depositar</span>
          <span className="mt-1 block text-xs text-muted-foreground">
            Adicionar saldo
          </span>
        </span>
      </button>
      {open ? <DepositDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}
