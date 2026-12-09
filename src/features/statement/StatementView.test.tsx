import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { StatementView } from "./StatementView";
import { createStatementMockData } from "@/mocks/statementMockData";
import { renderWithProviders } from "@/test/render";

describe("StatementView", () => {
  it("valida intervalo de datas personalizado", async () => {
    const user = userEvent.setup();
    renderWithProviders(<StatementView transactions={createStatementMockData()} />);

    await user.selectOptions(screen.getByLabelText("Período"), "CUSTOM");
    await user.type(screen.getByLabelText("Data inicial"), "2026-12-10");
    await user.type(screen.getByLabelText("Data final"), "2026-12-08");

    expect(screen.getByRole("alert")).toHaveTextContent("A data inicial deve ser anterior");
  });
});
