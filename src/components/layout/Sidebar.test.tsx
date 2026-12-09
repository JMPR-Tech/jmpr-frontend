import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MainLayout } from "@/components/layout/MainLayout";
import { allNavigation } from "@/components/layout/navigation";
import { renderWithProviders } from "@/test/render";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

vi.mock("next/link", () => ({
  default: "a",
}));

function renderLayout() {
  return renderWithProviders(
    <MainLayout>
      <p>Conteúdo da página</p>
    </MainLayout>,
  );
}

describe("navegação lateral", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.sidebarMode;
  });

  it("alterna os estados, mantém todos os links acessíveis e salva a preferência", async () => {
    const user = userEvent.setup();
    renderLayout();

    const navigation = screen.getByRole("navigation", {
      name: "Navegação principal",
    });

    for (const item of allNavigation) {
      expect(
        within(navigation).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    }

    expect(
      within(navigation).getByRole("link", { name: "Início" }),
    ).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "Recolher menu" }));
    expect(
      screen.getByRole("button", { name: "Expandir menu" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(window.localStorage.getItem("jumper-guard-sidebar-mode")).toBe(
      "compact",
    );

    for (const item of allNavigation) {
      const link = within(navigation).getByRole("link", { name: item.label });
      expect(link).toHaveAttribute("title", item.label);
      expect(link).toHaveAttribute("href", item.href);
    }

    await user.click(screen.getByRole("button", { name: "Expandir menu" }));
    expect(
      screen.getByRole("button", { name: "Recolher menu" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(window.localStorage.getItem("jumper-guard-sidebar-mode")).toBe(
      "expanded",
    );
  });

  it("restaura a preferência compacta salva", async () => {
    window.localStorage.setItem("jumper-guard-sidebar-mode", "compact");
    renderLayout();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Expandir menu" }),
      ).toHaveAttribute("aria-expanded", "false");
    });
  });

  it("abre e fecha o menu móvel pelo botão e pelo Escape", async () => {
    const user = userEvent.setup();
    renderLayout();

    const toggle = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(toggle);

    const drawer = screen.getByRole("dialog", { name: "Menu de navegação" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    for (const item of allNavigation) {
      expect(
        within(drawer).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    }

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Menu de navegação" })).toBeNull();

    await user.click(toggle);
    await user.click(toggle);
    expect(screen.queryByRole("dialog", { name: "Menu de navegação" })).toBeNull();
  });

  it("fecha o menu móvel ao clicar fora ou navegar por um item", async () => {
    const user = userEvent.setup();
    renderLayout();

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    let drawer = screen.getByRole("dialog", { name: "Menu de navegação" });
    const pixLink = within(drawer).getByRole("link", { name: "Pix" });
    pixLink.addEventListener("click", (event) => event.preventDefault(), {
      once: true,
    });
    await user.click(pixLink);
    expect(screen.queryByRole("dialog", { name: "Menu de navegação" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    drawer = screen.getByRole("dialog", { name: "Menu de navegação" });
    await user.click(document.body);
    expect(screen.queryByRole("dialog", { name: "Menu de navegação" })).toBeNull();
  });
});
