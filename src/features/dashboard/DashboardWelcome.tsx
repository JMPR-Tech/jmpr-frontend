"use client";

import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";

export function DashboardWelcome() {
  const { customer, customerStatus } = useCustomerAccount();
  const firstName = customer?.nomeCompleto?.trim().split(/\s+/)[0];

  return (
    <section aria-labelledby="dashboard-title">
      <h1
        id="dashboard-title"
        className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        Olá{firstName ? `, ${firstName}` : ""}!{" "}
        <span aria-hidden="true">👋</span>
      </h1>
      {customerStatus === "error" ? (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          Não foi possível carregar os dados do cliente.
        </p>
      ) : null}
    </section>
  );
}
