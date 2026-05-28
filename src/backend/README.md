# Backend — MCFC Platform (Etapa 3)

API **NestJS** + **Prisma** + **PostgreSQL**. Código de produção nesta pasta;
o nome histórico `backend/` no enunciado e ADRs refere-se a este módulo.

## Referências de design (Etapa 2 — não reimplementar sem ler)

| Artefacto | Caminho |
|-----------|---------|
| Modelo de dados | [`../../2-arquitetura-design/14.modelo-de-dados.md`](../../2-arquitetura-design/14.modelo-de-dados.md) |
| Especificação API | [`../../2-arquitetura-design/15.api.md`](../../2-arquitetura-design/15.api.md) |
| OpenAPI preliminar | [`../../2-arquitetura-design/openapi/mcfc.openapi.yaml`](../../2-arquitetura-design/openapi/mcfc.openapi.yaml) |
| ADRs | [`../../2-arquitetura-design/13.adrs/`](../../2-arquitetura-design/13.adrs/) |
| Visão arquitetural | [`../../2-arquitetura-design/12.arquitetura.md`](../../2-arquitetura-design/12.arquitetura.md) |

## Setup

Ver [`../../3-implementacao/18.setup.md`](../../3-implementacao/18.setup.md) v1.0 (Onda 10).

```bash
docker compose up -d postgres   # ou POSTGRES_PORT=5433 se 5432 ocupada
cd src/backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev    # http://localhost:3000/api/v1
npm test             # MCFC-T-INT-AUT-01/02, SHL-01
```
