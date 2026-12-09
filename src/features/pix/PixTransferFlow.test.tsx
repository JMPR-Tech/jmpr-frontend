import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { PixTransferFlow } from "./PixTransferFlow";

describe("PixTransferFlow", () => {
  it("valida chave e valor antes de continuar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PixTransferFlow />);

    await user.type(screen.getByLabelText("Digite uma chave demonstrativa"), "chave");
    expect(screen.getByRole("alert")).toHaveTextContent("Digite uma chave válida");
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
  });

  it("permite confirmar ou cancelar uma transferência aguardando confirmação", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PixTransferFlow />);

    await user.type(screen.getByLabelText("Digite uma chave demonstrativa"), "joao.silva@example.test");
    await user.type(screen.getByLabelText("Valor"), "1250,50");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.click(screen.getByRole("button", { name: "Confirmar dados" }));
    await user.click(screen.getByRole("button", { name: "Continuar para confirmação" }));

    expect(await screen.findByText("Transferência aguardando confirmação")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar solicitação" }));
    expect(await screen.findByText("Solicitação cancelada")).toBeInTheDocument();
  });
});
