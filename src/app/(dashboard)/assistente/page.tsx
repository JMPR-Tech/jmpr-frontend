import { Suspense } from "react";
import { connection } from "next/server";
import { AssistantChat } from "@/features/assistant/AssistantChat";
import { createStatementMockData } from "@/mocks/statementMockData";

export default function AssistentePage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Preparando o assistente demonstrativo...
          </p>
        }
      >
        <CurrentAssistantChat />
      </Suspense>
    </div>
  );
}

async function CurrentAssistantChat() {
  await connection();

  return <AssistantChat transactions={createStatementMockData()} />;
}
