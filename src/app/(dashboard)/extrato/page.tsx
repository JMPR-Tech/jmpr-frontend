import { Suspense } from "react";
import { connection } from "next/server";
import { StatementView } from "@/features/statement/StatementView";
import { createStatementMockData } from "@/mocks/statementMockData";

export default function ExtratoPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="statement-title" className="print:hidden">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="statement-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Extrato
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Consulte suas entradas e saídas.
        </p>
      </section>

      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Carregando movimentações...
          </p>
        }
      >
        <CurrentStatement />
      </Suspense>
    </div>
  );
}

async function CurrentStatement() {
  await connection();

  return <StatementView transactions={createStatementMockData()} />;
}
