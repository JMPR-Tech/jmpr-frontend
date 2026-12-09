import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { LoginForm } from "./LoginForm";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("LoginForm", () => {
  beforeEach(() => push.mockReset());

  it("não oferece recuperação de senha", () => {
    renderWithProviders(<LoginForm />);
    expect(screen.queryByText("Esqueci minha senha")).not.toBeInTheDocument();
  });

  it("mostra erros de validação e mantém os dados", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("E-mail"), "email-invalido");
    await user.type(screen.getByLabelText("Senha"), "123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(screen.getByText("Informe uma senha com exatamente 8 dígitos numéricos.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue("email-invalido");
  });

  it("envia credenciais válidas", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("E-mail"), "cliente@jmpr.com");
    await user.type(screen.getByLabelText("Senha"), "12345678");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(push).toHaveBeenCalledWith("/dashboard");
  });

  it("mantém dados e mostra alerta amigável em erro de API", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm onSubmitLogin={async () => { throw new Response(null, { status: 401 }); }} />);

    await user.type(screen.getByLabelText("E-mail"), "cliente@jmpr.com");
    await user.type(screen.getByLabelText("Senha"), "12345678");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível autorizar");
    expect(screen.getByLabelText("E-mail")).toHaveValue("cliente@jmpr.com");
  });

  it("abre o cadastro em modal e fecha com ESC", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    const trigger = screen.getByRole("button", { name: "Criar conta" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("fecha o modal pelo botão X e mantém o botão como foco de retorno", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    const trigger = screen.getByRole("button", { name: "Criar conta" });
    await user.click(trigger);
    await user.click(await screen.findByRole("button", { name: "Fechar cadastro" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("cadastra com sucesso, fecha o modal e informa no Login", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Nome completo"), "Maria da Silva");
    await user.type(within(dialog).getByLabelText("E-mail"), "maria@jmpr.com");
    await user.type(within(dialog).getByLabelText("Telefone"), "11999999999");
    await user.type(within(dialog).getByLabelText("CPF"), "11144477735");
    await user.type(within(dialog).getByLabelText("Senha"), "Seguranca1!");
    await user.type(within(dialog).getByLabelText("Confirmar senha"), "Seguranca1!");
    await user.click(within(dialog).getByRole("button", { name: "Criar conta" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(await screen.findByRole("status")).toHaveTextContent("Cadastro realizado com sucesso");
  });
});
