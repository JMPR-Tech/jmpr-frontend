import { AccountDetails } from "@/features/accounts/AccountDetails";
import { AccountBalanceCard } from "@/features/accounts/AccountBalanceCard";
import { PixKeysCard } from "@/features/accounts/PixKeysCard";

export default function ContasPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="accounts-title">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="accounts-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Minhas contas
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Consulte os dados da sua conta digital e suas chaves Pix.
        </p>
      </section>

      <AccountBalanceCard />

      <div className="grid gap-5 lg:grid-cols-2">
        <AccountDetails />

        <PixKeysCard />
      </div>
    </div>
  );
}
