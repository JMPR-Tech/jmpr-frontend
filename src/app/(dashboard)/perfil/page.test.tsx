import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import PerfilPage from "./page";

describe("PerfilPage", () => {
  it("exibe os dados pessoais e de identificação do titular", () => {
    renderWithProviders(<PerfilPage />);

    expect(screen.getByRole("heading", { name: "Perfil" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Pâmela Norberto" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Agência")).toBeInTheDocument();
    expect(screen.getByText("0001")).toBeInTheDocument();
    expect(screen.getByText("Número da conta")).toBeInTheDocument();
    expect(screen.getByText("0481234-7")).toBeInTheDocument();
    expect(screen.getByText("E-mail")).toBeInTheDocument();
    expect(screen.getByText("pamela@jumperguard.com")).toBeInTheDocument();
    expect(screen.getByText("CPF")).toBeInTheDocument();
    expect(screen.getByText("•••.982.247-••")).toBeInTheDocument();
    expect(screen.getByText("Telefone")).toBeInTheDocument();
    expect(screen.getByText("(11) 98765-4321")).toBeInTheDocument();
  });
});
