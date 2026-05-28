# Frontend — MCFC Platform (Etapa 3)

Aplicação **React** + **TypeScript** de produção. O protótipo Vite da Etapa 2 foi
**descontinuado** (2026-05-28); wireframes aceites permanecem como **48 PNG** em
[`../../2-arquitetura-design/ui/exports/`](../../2-arquitetura-design/ui/exports/).

## Portagem desde o protótipo (histórico)

| Origem (Etapa 2, removida) | Destino (produção) |
|----------------------------|--------------------|
| layouts + shell | `src/layouts/` + componentes shell |
| páginas / rotas (`16.ui.md` §6) | `src/routes/` |
| mocks estáticos | API + seed em dev |
| Tokens / Tailwind | design system (`16.ui.md` §2; `src/index.css`) |

Especificação UI: [`../../2-arquitetura-design/16.ui.md`](../../2-arquitetura-design/16.ui.md).

Contratos API: [`../../2-arquitetura-design/15.api.md`](../../2-arquitetura-design/15.api.md) +
[`openapi/mcfc.openapi.yaml`](../../2-arquitetura-design/openapi/mcfc.openapi.yaml).

Assets estáticos: [`public/`](public/) (`emblema.png`, `favicon.svg`, `icons.svg`).

## Setup

```bash
cp .env.example .env
npm install
# Terminal 1 — na raiz: docker compose up -d postgres
# Terminal 2 — backend com MAGIC_LINK_DEV_EXPOSE=true
cd ../backend && npm run start:dev
# Terminal 3
npm run dev
```

Ver [`../../3-implementacao/18.setup.md`](../../3-implementacao/18.setup.md) §8.

## Testes

```bash
npm run test:unit
npm run test:e2e   # MCFC-T-E2E-AUT-01
```
