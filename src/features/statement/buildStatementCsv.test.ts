import { describe, expect, it } from "vitest";
import type { Movimentacao } from "@/mocks/statementMockData";
import { buildStatementCsv } from "./buildStatementCsv";

function transaction(overrides: Partial<Movimentacao> = {}): Movimentacao {
  return {
    id: "statement-1",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pagamento",
    valor: 12.5,
    dataHora: "2024-06-15T12:00:00.000Z",
    ...overrides,
  };
}

describe("buildStatementCsv", () => {
  it("writes UTF-8 BOM, formatted dates, decimal values and an optional balance column", () => {
    const csv = buildStatementCsv([
      { ...transaction(), saldo: 1240.5 },
    ]);

    expect(csv).toBe(
      '\uFEFF"data";"descrição";"tipo";"valor";"saldo"\r\n"15/06/2024";"Pagamento";"Saída";"12,50";"1.240,50"',
    );
  });

  it("escapes quotes and delimiters while preserving accented and multiline descriptions", () => {
    const csv = buildStatementCsv([
      transaction({
        descricao: 'Café, "almoço"; revisão\nconfirmada',
      }),
    ]);

    expect(csv).toContain('"Café, ""almoço""; revisão\nconfirmada"');
  });

  it.each(["=", "+", "-", "@"])(
    "neutralizes descriptions beginning with %s",
    (prefix) => {
      const csv = buildStatementCsv([
        transaction({ descricao: `${prefix}formula()` }),
      ]);

      expect(csv).toContain(`"'${prefix}formula()"`);
    },
  );

  it("keeps a negative amount numeric and does not add a balance column when absent", () => {
    const csv = buildStatementCsv([transaction({ valor: -12.5 })]);

    expect(csv).toContain('"Saída";"-12,50"');
    expect(csv.split("\r\n")[0]).toBe(
      '\uFEFF"data";"descrição";"tipo";"valor"',
    );
  });

  it("returns only the header row for an empty list", () => {
    expect(buildStatementCsv([])).toBe(
      '\uFEFF"data";"descrição";"tipo";"valor"',
    );
  });
});
