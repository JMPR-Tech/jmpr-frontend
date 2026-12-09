import { describe, expect, it } from "vitest";
import { maskCpf, maskPhone } from "./masks";

describe("máscaras", () => {
  it("formata CPF enquanto digita", () => {
    expect(maskCpf("11144477735")).toBe("111.444.777-35");
  });

  it("formata celular e telefone fixo", () => {
    expect(maskPhone("11999999999")).toBe("(11) 99999-9999");
    expect(maskPhone("1133334444")).toBe("(11) 3333-4444");
  });
});
