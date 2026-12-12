# Jumper Guard

Frontend inicial da plataforma financeira Jumper Guard, preparado com Next.js,
React, TypeScript, Tailwind CSS e shadcn/ui.

## Requisitos

- Node.js 20.9 ou superior
- npm

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) para acessar o dashboard
provisório. A rota raiz redireciona para `/dashboard`.

## API

Copie `.env.example` para `.env.local` e configure `NEXT_PUBLIC_API_URL` com a
URL da API. O valor de referência aponta para a API de produção. As chamadas
passam pelo Route Handler do Next.js, que evita as restrições de CORS da API.
Reinicie o servidor de desenvolvimento após alterar essa variável.

### O que já está integrado

| Tela ou fluxo | Situação |
|---|---|
| Cadastro de cliente | integrado (`clienteService`) |
| Conta e saldo | integrado (`contaService`) |
| Pix: solicitar, verificar (Pausa Preventiva), confirmar, cancelar e avisos de horário | integrado (`pixService`) |
| Extrato e resumo de movimentações no dashboard | integrado (`movimentacaoService`) |
| Assistente: chat e histórico persistido | integrado (`assistenteService`) |
| Central de segurança | parcialmente demonstrativa |

As rotas em `src/app/backend-api/api` repassam cada chamada ao backend (`src/lib/apiProxy.ts`).
As consultas de movimentações exigem o UUID real da conta e compartilham os mesmos
filtros de período no extrato e no dashboard. O Swagger consultado não declara
esquema de autenticação para esses endpoints.

## Verificações

```bash
npx tsc --noEmit
npm run lint
npx next build --webpack
```

## Estrutura

- `src/app`: rotas, layout raiz e estilos globais do App Router.
- `src/app/(auth)`: páginas públicas `/login` e `/cadastro`, sem navegação principal.
- `src/app/(dashboard)`: páginas `/dashboard`, `/pix`, `/extrato`, `/seguranca`,
  `/assistente` e `/configuracoes`, compartilhando o layout da área do cliente.
- `src/components/ui`: componentes shadcn/ui.
- `src/components/layout`: marca, sidebar, header, navegação mobile e layout principal.
- `src/components/shared`: componentes reutilizáveis, incluindo o placeholder de página.
- `src/features`, `src/services`, `src/hooks`, `src/types`, `src/utils` e
  `src/styles`: áreas estruturais para funcionalidades futuras.

O alias `@/*` aponta para `src/*`. A configuração do shadcn/ui está em
`components.json`, e os tokens de marca ficam em `src/app/globals.css`.
