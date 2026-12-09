import { describe, expect, it, vi } from "vitest";

const redirect = vi.fn();
vi.mock("next/navigation", () => ({ redirect }));

describe("rota de cadastro antiga", () => {
  it("redireciona para o Login", async () => {
    const { default: CadastroPage } = await import("./page");
    CadastroPage();
    expect(redirect).toHaveBeenCalledWith("/");
  });
});
