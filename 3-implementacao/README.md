# 3 — Implementação (Etapa 3)

Implementação e Desenvolvimento Assistido por LLM (23MAR–13ABR 2026).
O código-fonte está em [`../src/`](../src/) (backend NestJS + frontend React).

## Ficheiros desta pasta

| Ficheiro / pasta | Conteúdo |
|-----------------|----------|
| [`18.setup.md`](18.setup.md) | Setup do monorepo, Docker, variáveis de ambiente |
| [`19.modulos/`](19.modulos/) | Documentação por módulo (auth, bar, campo, financeiro, …) |
| [`20.diario-implementacao.md`](20.diario-implementacao.md) | Diário de decisões de implementação |
| [`21.demo.md`](21.demo.md) | Roteiro de demonstração (passo-a-passo) |
| [`demo/`](demo/) | Screenshots e artefactos de demo |

## Como arrancar

```bash
cd ../src
docker compose up --build
# UI: http://localhost:5173 | API: http://localhost:3000/api/v1
```

## `_processo/`

Rasto interno: `.ondas/` (planos de sessão), `CHANGELOG-etapa3.md`, `.plano-ondas-14-26.md`.
Não é material de defesa.
