# MCFC Platform — LI4 2025/2026

Plataforma de gestão para o **Monte Córdova Futebol Clube (MCFC)** — trabalho
prático de **Laboratórios de Informática IV**, com engenharia de software
assistida por LLM (rasto em [`prompts-llm/`](prompts-llm/)).

> Avaliação académica e demonstração local (Docker). Não é software de produção.

---

## Começa aqui

1. [`relatorio-g38.pdf`](relatorio-g38.pdf) — relatório final entregue
2. [`0-enquadramento/`](0-enquadramento/) — enunciado, contexto e método LLM
3. [`1-requisitos/`](1-requisitos/) — requisitos, SRS, UML (Etapa 1)
4. [`2-arquitetura-design/`](2-arquitetura-design/) — arquitetura, ADRs, modelo de dados, API, UI (Etapa 2)
5. [`3-implementacao/`](3-implementacao/) — setup, módulos, diário, roteiro de demo (Etapa 3); código em `src/`
6. [`4-verificacao-validacao/`](4-verificacao-validacao/) — plano de testes (Etapa 4)
7. [`prompts-llm/`](prompts-llm/) — rasto de uso de LLM (entregável exigido pelo enunciado)
8. [`src/`](src/) — código-fonte: `backend/` (NestJS + Prisma) e `frontend/` (React)

---

## Mapa do repositório

| Pasta | Conteúdo |
|-------|----------|
| [`0-enquadramento/`](0-enquadramento/) | Enunciado UC, checklist de entregáveis, matriz de rastreabilidade, metodologia LLM |
| [`1-requisitos/`](1-requisitos/) | `00`–`11`: scoping, domínio, stakeholders, entrevistas, RFs, RNFs, US, UC, UML, SRS |
| [`2-arquitetura-design/`](2-arquitetura-design/) | `12`–`17`: arquitetura (C4), ADRs, modelo de dados, OpenAPI, wireframes UI (48 PNG) |
| [`3-implementacao/`](3-implementacao/) | `18`–`21`: setup, módulos por área, diário de decisões, roteiro de demo |
| [`4-verificacao-validacao/`](4-verificacao-validacao/) | `22`: plano de testes (unitários, integração, E2E) |
| [`prompts-llm/`](prompts-llm/) | Prompts e metodologia de uso de LLM por etapa |
| [`assets/`](assets/) | Emblema MCFC (PNG) |
| [`src/`](src/) | Código-fonte + `docker-compose.yml`, `Makefile`, `scripts/demo.sh` |

### Convenção de nomes

Dentro de cada pasta de etapa, os ficheiros seguem `NN[letra].nome-curto.md`
(ex.: `05a.eliciacao-de-requisitos.md`, `13.adrs/13.001.modelo-permissoes.md`).
A subpasta **`_processo/`** em cada etapa contém rasto de processo interno
(planos de ondas, CHANGELOGs, estado de sessão) — não é material de defesa.

---

## Como correr a demo

```bash
cd src

# Stack completa (recomendado)
docker compose up --build
# ou: make demo  |  ./scripts/demo.sh

# UI http://localhost:5173  |  API http://localhost:3000/api/v1
```

Roteiro passo-a-passo: [`3-implementacao/21.demo.md`](3-implementacao/21.demo.md).

Para testes no host (sem Docker):
```bash
cd src/backend && npm install && npm test
cd src/frontend && npm install && npm run test:unit
```

Stack: NestJS, Prisma, PostgreSQL, React, TypeScript, Jest, Playwright.

---

## Rastreabilidade req → design → código → testes

[`0-enquadramento/rastreabilidade.md`](0-enquadramento/rastreabilidade.md)

---

> `CLAUDE.md` (raiz) — instruções do agente LLM Claude Code; não é material de defesa.
