import Link from "next/link";

export default function LoginPage() {
  return (
    <>
      <p className="text-sm font-semibold text-primary">Bem-vindo de volta</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Acesse sua conta
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Entre na sua área Jumper Guard. O acesso estará disponível em uma
        próxima etapa.
      </p>
      <div className="mt-7 rounded-2xl border border-dashed border-primary/25 bg-background/80 px-5 py-6 text-center text-sm text-muted-foreground">
        O formulário de acesso será disponibilizado em breve.
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem uma conta?{" "}
        <Link
          href="/cadastro"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </>
  );
}
