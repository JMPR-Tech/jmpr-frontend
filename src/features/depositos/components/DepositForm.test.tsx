import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { DepositForm } from "./DepositForm";

describe("DepositForm", () => {
  it("bloqueia valor vazio e mostra erro junto ao campo", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DepositForm />);

    await user.click(screen.getByRole("button", { name: "Solicitar depósito" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Informe um valor.");
  });

  it("confirma um depósito válido", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DepositForm />);

    await user.type(screen.getByLabelText("Valor"), "150,50");
    await user.click(screen.getByRole("button", { name: "Solicitar depósito" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Solicitação de depósito registrada");
  });
});
