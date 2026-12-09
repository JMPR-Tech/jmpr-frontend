import { Suspense } from "react";
import { connection } from "next/server";
import { StatementView } from "@/features/statement/StatementView";
import { createStatementMockData } from "@/mocks/statementMockData";

export default function ExtratoPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="statement-title" className="print:hidden">
        <h1
          id="statement-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Extrato
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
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
