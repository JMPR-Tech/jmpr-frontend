import { Suspense } from "react";
import { connection } from "next/server";
import { PixTransferFlow } from "@/features/pix/PixTransferFlow";
import { RecentTransfers } from "@/features/pix/RecentTransfers";
import { createPixRecentTransfers } from "@/mocks/pixMockData";

export default function PixPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="pix-title">
        <h1
          id="pix-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Transferência Pix
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Faça uma transferência demonstrativa entre contas Jumper Guard.
        </p>
      </section>

      <PixTransferFlow />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Carregando transferências...
          </p>
        }
      >
        <CurrentRecentTransfers />
      </Suspense>
    </div>
  );
}

async function CurrentRecentTransfers() {
  await connection();

  return <RecentTransfers transfers={createPixRecentTransfers()} />;
}
