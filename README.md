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

## Verificações

```bash
npm run lint
npm run build
```

## Demonstração de risco alto no Pix

Para forçar o fluxo local de alto risco, defina `NEXT_PUBLIC_PIX_RISK_SIMULATION=true`
no `.env.local` na raiz antes de iniciar o Next.js. Em produção, configure a
variável também no momento do build, pois valores `NEXT_PUBLIC_` são incluídos
no bundle do navegador.

Esta demonstração usa apenas o estado local do frontend; não representa uma
classificação real de Machine Learning e não envia verificações, confirmações
ou cancelamentos à API.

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
