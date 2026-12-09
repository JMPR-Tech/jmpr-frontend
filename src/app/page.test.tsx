import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("rota inicial", () => {
  it("renderiza o Login", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });
});
