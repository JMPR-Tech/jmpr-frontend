import { screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { renderWithProviders } from "@/test/render";
import { formatCurrency } from "@/features/statement/statementFormatting";
import { dashboardMockData } from "@/features/dashboard/mockData";
import DashboardPage from "./page";

function GlobalPreferenceStatus() {
  const { hideBalances } = usePreferences();

  return <p>Outra tela: {hideBalances ? "oculto" : "visível"}</p>;
}

describe("DashboardPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.dashboardValuesHidden;
  });

  it("exibe saldo, ações rápidas e últimas movimentações", () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.getByRole("heading", { name: /Olá,/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Enviar Pix/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Últimas movimentações" })).toBeInTheDocument();
  });

  it("oculta todos os valores e não deixa números ou sinais no DOM", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);

    const toggle = screen.getByRole("button", { name: "Ocultar valores" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    const showButton = screen.getByRole("button", { name: "Mostrar valores" });
    expect(showButton).toHaveAttribute("aria-pressed", "true");
    expect(
      window.localStorage.getItem("jumper-guard-dashboard-hide-values"),
    ).toBe("true");
    expect(screen.getAllByText("R$ ••••")).toHaveLength(9);
    expect(
      screen.getAllByText("Valor oculto", { selector: ".sr-only" }),
    ).toHaveLength(9);

    const amounts = [
      dashboardMockData.account.availableBalance,
      dashboardMockData.account.awaitingVerification,
      dashboardMockData.cashFlow.inflows,
      dashboardMockData.cashFlow.outflows,
      ...dashboardMockData.transactions.map((transaction) => transaction.amount),
    ];
    for (const amount of amounts) {
      expect(document.body.textContent).not.toContain(formatCurrency(amount));
    }

    for (const description of dashboardMockData.transactions.map(
      (transaction) => transaction.description,
    )) {
      const transaction = screen.getByText(description).closest("article");
      expect(transaction?.textContent).not.toMatch(/[+−]/);
    }

    await user.click(showButton);
    expect(
      screen.getByRole("button", { name: "Ocultar valores" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByText(/R\$\s*8\.450,70/),
    ).toBeInTheDocument();
  });

  it("restaura a preferência salva antes da renderização", () => {
    window.localStorage.setItem("jumper-guard-dashboard-hide-values", "true");

    renderWithProviders(<DashboardPage />);

    expect(
      screen.getByRole("button", { name: "Mostrar valores" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("R$ ••••")).toHaveLength(9);
  });

  it("não renderiza valores reais no HTML inicial antes de carregar a preferência", () => {
    const markup = renderToString(<DashboardPage />);

    expect(markup).not.toContain(
      formatCurrency(dashboardMockData.account.availableBalance),
    );
    expect(markup.match(/R\$ ••••/g)).toHaveLength(9);
  });

  it("não altera as preferências usadas pelas outras telas", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <DashboardPage />
        <GlobalPreferenceStatus />
      </>,
    );

    await user.click(screen.getByRole("button", { name: "Ocultar valores" }));

    expect(screen.getByText("Outra tela: visível")).toBeInTheDocument();
    expect(window.localStorage.getItem("jumper-guard-hide-balances")).toBeNull();
  });

  it("mostra valores formatados e o sinal das movimentações quando visíveis", () => {
    renderWithProviders(<DashboardPage />);

    expect(
      screen.getByText(
        (_, element) =>
          element?.textContent?.replace(/\s/g, "") ===
          formatCurrency(
            dashboardMockData.account.availableBalance,
          ).replace(/\s/g, ""),
        { selector: "span" },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.textContent?.replace(/\s/g, "") ===
          formatCurrency(dashboardMockData.cashFlow.inflows).replace(
            /\s/g,
            "",
          ),
        { selector: "span" },
      ),
    ).toBeInTheDocument();
    const outflow = screen
      .getByText("Mercado do Bairro")
      .closest("article");
    expect(within(outflow!).getByText(/−R\$/)).toBeInTheDocument();
  });
});
