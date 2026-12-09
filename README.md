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

Abra [http://localhost:3000](http://localhost:3000) para acessar o login. O
cadastro é aberto em um modal a partir do login; usuários autenticados seguem
para o dashboard.

## Verificações

```bash
npm run lint
npm test
npm run build
```

## Estrutura

- `src/app`: rotas, layout raiz e estilos globais do App Router.
- `src/app/(auth)`: autenticação e redirecionamento da rota legada de cadastro.
- `src/app/(dashboard)`: páginas `/dashboard`, `/pix`, `/extrato`, `/seguranca`,
  `/assistente` e `/configuracoes`, compartilhando o layout da área do cliente.
- `src/components/ui`: componentes shadcn/ui.
- `src/components/layout`: marca, sidebar, header, navegação mobile e layout principal.
- `src/features`: componentes e lógica organizados por funcionalidade.

O alias `@/*` aponta para `src/*`. A configuração do shadcn/ui está em
`components.json`, e os tokens de marca ficam em `src/app/globals.css`.
