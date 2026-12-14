# Jumper Guard

Frontend do Jumper Guard, conta digital simulada que protege os clientes contra
golpes no Pix. Feito com Next.js 16, React 19, TypeScript, Tailwind CSS e shadcn/ui.

## Requisitos

- Node.js 20.9 ou superior
- npm

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). A rota raiz leva ao painel
(`/dashboard`); sem sessão ativa, a pessoa é levada para o `/login`.

## API

Copie `.env.example` para `.env.local` e configure `NEXT_PUBLIC_API_URL` com o
endereço base do backend, **sem `/api` e sem barra no final**:

| Backend | `NEXT_PUBLIC_API_URL` |
|---|---|
| Local | `http://localhost:8080` |
| Homologação (`develop`) | `https://jumperguard-backend-hml.onrender.com` |
| Produção (`main`) | `https://jumperguard-backend.onrender.com` |

Sem a variável, o front usa o backend de produção. As chamadas passam pelo Route
Handler do Next.js, que evita as restrições de CORS da API. Reinicie o servidor
de desenvolvimento após alterar essa variável. Na Vercel, a variável é gravada no
build: depois de mudar, é preciso fazer um novo deploy (Production para a `main`,
Preview para a `develop`).

### O que já está integrado

| Tela ou fluxo | Situação |
|---|---|
| Cadastro de cliente | integrado (`clienteService`) |
| Login, sessão (`/me`) e sair | integrado (`authService`) |
| Conta, saldo e chaves Pix do cadastro | integrado (`contaService`, `clienteService`) |
| Depósito | integrado (`depositoService`) |
| Pix: solicitar, verificar (Pausa Preventiva), confirmar, cancelar e avisos de horário | integrado (`pixService`) |
| Extrato e resumo de movimentações no dashboard | integrado (`movimentacaoService`) |
| Central de segurança: modo e horário de proteção, Pix pendentes e histórico de alertas | integrado (`contaService`, `pixService`) |
| Assistente: chat e histórico persistido por cliente | integrado (`assistenteService`) |
| Sugestões de perguntas do assistente | fixas no front (`src/mocks/assistantMockResponses.ts`) |

As rotas em `src/app/backend-api/api` repassam cada chamada ao backend (`src/lib/apiProxy.ts`).
As consultas de movimentações exigem o UUID real da conta e compartilham os mesmos
filtros de período no extrato e no dashboard.

### Sessão

O login cria uma sessão no backend, guardada no cookie `JSESSIONID` (HttpOnly).
O proxy repassa só esse cookie. Ao abrir ou recarregar a página, o front consulta
`/api/auth/me` para saber quem está logado; sem sessão, leva para o `/login`. A
sessão expira depois de 30 minutos sem uso e também se perde quando o backend
reinicia ou dorme no Render.

O que fica guardado no navegador:

| Dado | Onde | Para quê |
|---|---|---|
| `jumper-guard:client-id` | `sessionStorage` (por aba) | cliente da sessão, para as consultas de conta e extrato |
| `jumper-guard:pix-operations` | `sessionStorage` (por aba) | Pix pendentes criados nesta aba |
| `jumper-guard:hide-balances` | `localStorage` (todas as abas) | preferência "Ocultar saldo" |

### Servidor acordando

No plano gratuito, o backend dorme sem uso e pode levar de 1 a 2 minutos para
responder. Para isso:

- quando uma chamada passa de 5 segundos, aparece no rodapé o aviso "Aguarde
  alguns instantes enquanto a conexão é estabelecida";
- o tempo limite das chamadas é de 90 segundos;
- consultas (GET) que falham por conexão ou 502/503/504 são repetidas uma vez;
  envios (login, Pix, depósito) nunca são repetidos, para não duplicar operações.

### Limitações conhecidas

- O "Aguardando verificação" e o histórico de segurança mostram os Pix desta
  sessão e os Pix fora do horário de proteção guardados pela API. Pix de risco
  alto resolvidos em outra sessão não aparecem, porque a API ainda não tem uma
  rota que liste os Pix da conta.
- Os horários vêm do backend no fuso do servidor (UTC no Render), 3 horas à frente
  de Brasília, até o backend ser configurado com `TZ=America/Sao_Paulo`.
- Instituição ("Jumper Guard") e agência ("0001") são fixas: o backend não guarda
  esses dados.

## Verificações

```bash
npx tsc --noEmit
npm run lint
npx next build --webpack
```

## Estrutura

- `src/app`: rotas, layout raiz e estilos globais do App Router.
- `src/app/(auth)`: páginas públicas `/login` e `/cadastro`, sem navegação principal.
- `src/app/(dashboard)`: páginas `/dashboard`, `/contas`, `/pix`, `/extrato`,
  `/seguranca`, `/assistente` e `/configuracoes`, compartilhando o layout da área
  do cliente.
- `src/app/backend-api`: rotas que repassam as chamadas ao backend.
- `src/components/ui`: componentes shadcn/ui.
- `src/components/layout`: marca, sidebar, header, navegação mobile e layout principal.
- `src/components/auth`: formulários de login e cadastro.
- `src/components/accounts` e `src/components/preferences`: provedores do cliente,
  da conta, das configurações de segurança e das preferências.
- `src/components/shared`: componentes reutilizáveis, como o aviso de conexão.
- `src/features`: telas e componentes de cada área (contas, dashboard, Pix,
  extrato, segurança, assistente e configurações).
- `src/services`: chamadas à API, uma por recurso do backend.
- `src/lib`: cliente HTTP (`api.ts`), proxy e dados guardados no navegador.
- `src/hooks` e `src/types`: hooks compartilhados e tipos dos DTOs da API.

O alias `@/*` aponta para `src/*`. A configuração do shadcn/ui está em
`components.json`, e os tokens de marca ficam em `src/app/globals.css`.
