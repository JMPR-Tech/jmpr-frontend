import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatInput } from "./ChatInput";

describe("ChatInput", () => {
  it("não envia mensagem vazia", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} isProcessing={false} />);

    await user.type(screen.getByLabelText("Digite sua pergunta"), " ");
    expect(screen.getByRole("button", { name: "Enviar pergunta" })).toBeDisabled();
    expect(onSend).not.toHaveBeenCalled();
  });

  it("envia mensagem válida", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} isProcessing={false} />);

    await user.type(screen.getByLabelText("Digite sua pergunta"), "Qual é meu saldo?");
    await user.click(screen.getByRole("button", { name: "Enviar pergunta" }));
    expect(onSend).toHaveBeenCalledWith("Qual é meu saldo?");
  });
});
