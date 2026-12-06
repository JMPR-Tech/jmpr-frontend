export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground">
      <section className="w-full max-w-2xl rounded-3xl border border-border bg-surface p-8 text-center shadow-sm sm:p-12">
        <p className="mb-5 inline-flex rounded-full bg-complementary/30 px-4 py-2 text-sm font-medium text-primary">
          Ambiente frontend configurado
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Jumper Guard
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
          Plataforma financeira com foco em segurança e prevenção de fraudes.
        </p>
      </section>
    </main>
  );
}
