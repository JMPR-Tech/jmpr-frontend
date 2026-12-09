import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RegisterForm } from "./RegisterForm";

describe("RegisterForm", () => {
  it("mantém senha e confirmação obrigatórias", async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    render(<RegisterForm onSubmitRegistration={submit} />);

    await user.type(screen.getByLabelText("Nome completo"), "Maria da Silva");
    await user.type(screen.getByLabelText("E-mail"), "maria@jmpr.com");
    await user.type(screen.getByLabelText("Telefone"), "11999999999");
    await user.type(screen.getByLabelText("CPF"), "11144477735");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(screen.getByLabelText("Senha")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Confirmar senha")).toHaveAttribute("aria-invalid", "true");
    expect(submit).not.toHaveBeenCalled();
  });

  it("mantém dados e mostra erro de API", async () => {
    const user = userEvent.setup();
    render(
      <RegisterForm
        onSubmitRegistration={async () => {
          throw new Response(null, { status: 422 });
        }}
      />,
    );

    await user.type(screen.getByLabelText("Nome completo"), "Maria da Silva");
    await user.type(screen.getByLabelText("E-mail"), "maria@jmpr.com");
    await user.type(screen.getByLabelText("Telefone"), "11999999999");
    await user.type(screen.getByLabelText("CPF"), "11144477735");
    await user.type(screen.getByLabelText("Senha"), "Seguranca1!");
    await user.type(screen.getByLabelText("Confirmar senha"), "Seguranca1!");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Confira os dados informados");
    expect(screen.getByLabelText("E-mail")).toHaveValue("maria@jmpr.com");
  });

  it("envia CPF e telefone sem máscara", async () => {
    const user = userEvent.setup();
    const submit = vi.fn().mockResolvedValue(undefined);
    render(<RegisterForm onSubmitRegistration={submit} />);

    await user.type(screen.getByLabelText("Nome completo"), "Maria da Silva");
    await user.type(screen.getByLabelText("E-mail"), "maria@jmpr.com");
    await user.type(screen.getByLabelText("Telefone"), "11999999999");
    await user.type(screen.getByLabelText("CPF"), "11144477735");
    await user.type(screen.getByLabelText("Senha"), "Seguranca1!");
    await user.type(screen.getByLabelText("Confirmar senha"), "Seguranca1!");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(submit).toHaveBeenCalledWith(expect.objectContaining({
      cpf: "11144477735",
      phone: "11999999999",
    }));
  });
});
