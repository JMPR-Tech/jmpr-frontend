import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { createStatementMockData } from "@/mocks/statementMockData";
import { AssistantChat } from "./AssistantChat";

describe("AssistantChat", () => {
  it("exibe histórico inicial e recebe uma resposta", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AssistantChat transactions={createStatementMockData()} />);

    expect(screen.getByRole("log", { name: "Mensagens da conversa" })).toHaveTextContent(
      "Olá! Sou o assistente do Jumper Guard.",
    );

    await user.type(screen.getByLabelText("Digite sua pergunta"), "Qual é meu saldo?");
    await user.click(screen.getByRole("button", { name: "Enviar pergunta" }));

    expect(await screen.findByText(/Seu saldo demonstrativo atual/)).toBeInTheDocument();
  });
});
