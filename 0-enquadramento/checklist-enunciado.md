# Checklist — Entregáveis por etapa (enunciado LI4)

> Fonte: [`0-enquadramento/enunciado-trabalho-pratico.md`](enunciado-trabalho-pratico.md) §3.
> **Estado e versão dos artefactos vivem em `CLAUDE.md` §4.2** (source of
> truth). Aqui registamos apenas `[x] / [ ] / [~]` por entregável do enunciado.

**Legenda:** `[x]` fechado no repo · `[ ]` pendente · `[~]` em curso

---

## Etapa 1 — Conceção e Engenharia de Requisitos (09FEV–02MAR2026)

| Tarefa (enunciado) | Artefacto | Estado |
|--------------------|-----------|--------|
| Domínio do sistema | `1-requisitos/01.dominio-e-glossario.md` | [x] |
| Stakeholders | `1-requisitos/02.stakeholders.md` | [x] |
| Contexto e restrições | `1-requisitos/04.contexto-e-restricoes.md` | [x] |
| Eliciação / plano | `1-requisitos/05a.eliciacao-de-requisitos.md` | [x] |
| Entrevistas simuladas | `1-requisitos/05b.*` | [x] |
| Síntese de necessidades | `1-requisitos/05c.sintese-de-necessidades.md` | [x] |
| Requisitos funcionais | `1-requisitos/06.requisitos-funcionais.md` | [x] |
| Requisitos não-funcionais | `1-requisitos/07.requisitos-nao-funcionais.md` | [x] |
| User stories | `1-requisitos/08.user-stories.md` | [x] |
| Casos de uso | `1-requisitos/09.casos-de-uso.md` | [x] |
| Diagramas UML | `1-requisitos/10.uml.md` + `1-requisitos/uml/*.puml` | [x] |
| SRS (IEEE 29148) | `1-requisitos/11.srs.md` | [x] |
| Rasto LLM | `prompts-llm/` | [x] |

---

## Etapa 2 — Arquitetura e Design (02MAR–23MAR2026)

| Tarefa | Artefacto | Estado |
|--------|-----------|--------|
| Visão arquitetural | `2-arquitetura-design/12.arquitetura.md` | [x] |
| ADRs (L1–L8) | `2-arquitetura-design/13.adrs/` | [x] L1–L5 + C2 + `13.006`/`13.007`/`13.008` aceites (2026-05-27) |
| Modelo de dados | `2-arquitetura-design/14.modelo-de-dados.md` | [x] v4 aceite (RGPD/FED) |
| API preliminar (OpenAPI) | `2-arquitetura-design/15.api.md` + `openapi/mcfc.openapi.yaml` | [x] v2 (2026-05-27) |
| Design UI | `2-arquitetura-design/16.ui.md` + PNG | [x] v2 aceite (2026-05-27); 48 PNG em `2-arquitetura-design/ui/exports/` |
| UML classes, sequência, **componentes** | `1-requisitos/10` + `2-arquitetura-design/uml/` | [x] *componentes:* `1-requisitos/uml/componentes.puml` + C4 `2-arquitetura-design/uml/c4-contentores.puml` (enunciado coberto; sem `2-arquitetura-design/10` separado) |
| Estratégia de testes (alto nível) | `2-arquitetura-design/17.estrategia-testes.md` | [x] v1.1 aceite (2026-05-27); Ap. B fechado |
| Rasto LLM | `prompts-llm/etapa2.prompts.md` | [x] |

**Restrição Etapa 2:** evidência visual = PNG em `2-arquitetura-design/ui/exports/`; código de produção em `src/backend/`, `src/frontend/` (Etapa 3).

---

## Etapa 3 — Implementação (23MAR–13ABR2026)

| Tarefa | Artefacto | Estado |
|--------|-----------|--------|
| Setup monorepo + Docker | `3-implementacao/18.setup.md` + `src/*` + `docker-compose.yml` | [x] Ondas 14–26 (2026-05-27) |
| Módulos MVP | `3-implementacao/19.modulos/` + `src/backend` · `src/frontend` | [x] |
| Diário implementação | `20.diario-implementacao.md` | [x] |
| Seed + demo | `21.demo.md` + `demo:reset` / `demo:e2e` | [x] |
| Rasto LLM | `prompts-llm/etapa3.prompts.md` | [x] |

---

## Etapa 4 — V&V e Qualidade (13ABR–11MAI2026)

| Tarefa | Artefacto | Estado |
|--------|-----------|--------|
| Plano de testes | `22.plano-testes.md` | [x] v1 2026-05-28; cobertura medida no relatório |
| Testes (unit/integration/E2E) | código + relatórios | [ ] |
| Relatório qualidade / ISO 25010 | `24.relatorio-qualidade.md` | [ ] |
| Verificação SRS | matriz em `rastreabilidade.md` | [ ] |
| Não-conformidades | `25.nao-conformidades.md` | [ ] |

---

## Entrega final (26–27MAI2026)

| Tarefa | Artefacto | Estado |
|--------|-----------|--------|
| Sistema instalável (Docker) | `docker-compose.yml` | [ ] |
| Guia operação/manutenção | `relatorio/` ou `docs/` | [ ] |
| Relatório final (Typst) | `relatorio-final/main.typ` | [x] PDF ~2026-05-28; `typst compile` → `main.pdf` |
| Apresentação técnica | `apresentacao/` | [ ] |

---

## Resultados esperados (enunciado §4) — cobertura no relatório

| Competência | Onde demonstrar |
|-------------|-----------------|
| Ciclo de vida completo | Checklist + `relatorio/` cap. processo |
| Papel dos LLM | `prompts-llm/00.metodologia.md` + cap. LLM |
| Aplicação ética da IAG | Simulação declarada + validação autor |
| Visão crítica benefícios/limitações | `relatorio/` cap. reflexão (enunciado §5) |
| Software nível profissional | Demo + testes + documentação |
