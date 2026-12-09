import { accountMockData, type PixKeyType } from "@/mocks/accountMockData";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("pt-BR");
}

function getPixKeyValue(type: PixKeyType) {
  return accountMockData.demonstration.pixKeys.find(
    (key) => key.type === type,
  )?.value;
}

const profileFields = [
  { label: "Agência", value: accountMockData.demonstration.agency },
  { label: "Número da conta", value: accountMockData.account.numeroConta },
  { label: "E-mail", value: getPixKeyValue("E-mail") },
  { label: "CPF", value: getPixKeyValue("CPF") },
  { label: "Telefone", value: getPixKeyValue("Celular") },
].filter(({ value }) => value);

export function ProfileView() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="profile-title">
        <h1 id="profile-title" className="text-2xl font-semibold tracking-tight">
          Perfil
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Dados pessoais e identificação do titular.
        </p>
      </section>

      <section
        aria-labelledby="profile-details-title"
        className="rounded-2xl bg-white p-5 sm:p-6"
      >
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary"
          >
            {getInitials(accountMockData.customer.nomeCompleto)}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Titular da conta
            </p>
            <h2
              id="profile-details-title"
              className="mt-1 break-words text-base font-semibold sm:text-lg"
            >
              {accountMockData.customer.nomeCompleto}
            </h2>
          </div>
        </div>

        <dl className="mt-5 grid gap-4 border-t border-black/10 pt-5 sm:grid-cols-2">
          {profileFields.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
