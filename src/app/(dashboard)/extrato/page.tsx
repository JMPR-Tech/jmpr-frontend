import { Suspense } from "react";
import { connection } from "next/server";
import { StatementView } from "@/features/statement/StatementView";
import { createStatementMockData } from "@/mocks/statementMockData";

export default function ExtratoPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="statement-title">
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
