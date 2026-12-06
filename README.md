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

Abra [http://localhost:3000](http://localhost:3000) para visualizar a página
inicial provisória.

## Verificações

```bash
npm run lint
npm run build
```

## Estrutura

- `src/app`: rotas, layout raiz e estilos globais do App Router.
- `src/components/ui`: componentes shadcn/ui.
- `src/components/layout` e `src/components/shared`: componentes reutilizáveis.
- `src/features`, `src/services`, `src/hooks`, `src/types`, `src/utils` e
  `src/styles`: áreas estruturais para funcionalidades futuras.

O alias `@/*` aponta para `src/*`. A configuração do shadcn/ui está em
`components.json`, e os tokens de marca ficam em `src/app/globals.css`.
