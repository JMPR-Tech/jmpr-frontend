import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState } from "./states";

describe("componentes de estado", () => {
  it("exibe empty state", () => {
    render(<EmptyState title="Nada por aqui" description="Sem movimentações." />);
    expect(screen.getByText("Nada por aqui")).toBeInTheDocument();
  });

  it("permite tentar novamente em erro", async () => {
    const retry = vi.fn();
    render(<ErrorState message="Não foi possível carregar." onRetry={retry} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
