import Link from "next/link";

export default function CadastroPage() {
  return (
    <>
      <p className="text-sm font-semibold text-primary">Comece com segurança</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Crie sua conta
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Em breve você poderá iniciar seu cadastro e conhecer a plataforma
        Jumper Guard.
      </p>
      <div className="mt-7 rounded-2xl border border-dashed border-primary/25 bg-background/80 px-5 py-6 text-center text-sm text-muted-foreground">
        O formulário de cadastro será disponibilizado em breve.
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Acessar conta
        </Link>
      </p>
    </>
  );
}
