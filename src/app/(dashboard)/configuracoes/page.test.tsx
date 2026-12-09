import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import ConfiguracoesPage from "./page";

describe("ConfiguracoesPage", () => {
  it("exibe os ajustes sem ação para sair", () => {
    renderWithProviders(<ConfiguracoesPage />);

    expect(
      screen.getByRole("heading", { name: "Configurações" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Proteção de Transações" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Pix com Pausa" })).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Ativar horário de proteção" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Ocultar saldo" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Salvar configuração" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Sair da conta" }),
    ).not.toBeInTheDocument();
  });
});
