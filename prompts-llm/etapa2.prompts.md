# Etapa 2 — Registo de Prompts

> **Etapa 2 — Arquitetura e Design do Software Assistida por LLM**
> Sistema: Plataforma de gestão para o Monte Córdova Futebol Clube (MCFC)
> Período: 02MAR2026 – 23MAR2026 (arranque 2026-05-26)
> Cobre: 12 Visão arquitetural, 13 ADRs, 14–17 design. Etapa 1 congelada.
> Versão: 1 (arranque).

Política de registo e convenções: ver `00.metodologia.md`.

---

## Onda 01 — Arranque + `12.arquitetura.md` v1

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `2-arquitetura-design/12.arquitetura.md` v1, `2-arquitetura-design/uml/c4-*.puml`,
  bootstrap governação Etapa 2.
- Entrada: plano aprovado «Arranque Etapa 2»; SRS v1.1; `05c` §2/§7; `10.uml` §7.

**Prompt-pivô.**

> Arranque Etapa 2 — Arquitetura e Design. Implementar plano: bootstrap,
> `12.arquitetura.md` v1 (C4 L1–L3 + 4+1 referenciado), diagramas C4,
> actualizar governação. Sem código.

**Decisões metodológicas.**

1. **C4 primário + 4+1 secundário** — reutiliza PlantUML da Etapa 1 em
   vez de duplicar; novos diagramas só para L1/L2 C4.
2. **11 módulos NestJS** mantidos de `10.uml §7.2` — sem re-decomposição.
3. **ADRs L1–L7** ficam em backlog (`13.adrs/README.md`); onda 01 não
   fecha decisões concretas.

**Próximo chat previsto:** onda 02 — ADR L1 (modelo de permissões).

---

## Onda 02 — ADR L1 (modelo de permissões)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `2-arquitetura-design/13.adrs/13.001.modelo-permissoes.md` v1,
  `2-arquitetura-design/_processo/.ondas/02.plano.md`.
- Entrada: plano «Onda 02 ADR L1»; `12` §6/§9/§12; `05c` §3.2/§7; `05b.08` §5.3.

**Prompt-pivô.**

> Implementar onda 02 — ADR L1: RBAC/ABAC/híbrido para modelo colegial MCFC.
> Sem código.

**Decisões metodológicas.**

1. **Híbrido leve (RBAC + scopes)** — papéis/capabilities em tabelas seed;
   dimensões `area`, `escalao`, `temporada`, `contexto_pagamento`; rejeitado
   ABAC puro e RBAC plano.
2. **Pool bar** — sem papel único “responsável”; flag `veterano` + união grants.
3. **C2 absorvido** — S04/S07 cobertos em L1; sem ADR separado.
4. **Fronteira L5** — L1 define eventos de permissão; schema trilho em L5.

**Estado:** `aceite` (autor 2026-05-26). Defaults: header `X-MCFC-Contexto`;
catálogo amostra OK; `org.relatorio.exportar` Pós-MVP.

**Próximo chat previsto:** onda 03 — ADR L4 + L5.

---

## Onda 03 — ADRs L4 + L5 (rollover + auditoria)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `13.004.rollover-multi-temporada.md` v1,
  `13.005.modelo-auditoria.md` v1, `2-arquitetura-design/_processo/.ondas/03.plano.md`.
- Entrada: plano «Onda 03 L4+L5»; `13.001` aceite; `12` §7.2/§9/§12;
  `05c` §3.11; `06` RF-AUD-*; UC-AUD-01.

**Prompt-pivô.**

> Implementar onda 03 — ADRs L4 (rollover multi-temporada) e L5 (trilho
> auditoria append-only). Sem código.

**Decisões metodológicas.**

1. **L4** — Uma temporada activa; matriz HERDAR/COPIAR/RESETAR/NAO_APLICAR
   por domínio; `openSeason` transaccional; RF-OPC-10 separado.
2. **L5** — Tabela `EventoAuditoria` + `AuditService.emit` na mesma
   transacção Prisma; sem event sourcing; catálogo `tipo_evento` MVP.
3. **Fronteiras** — L1 define eventos de permissão; L4 define `temporada.*`;
   retenção trilho `[param]` até L6-res.
4. **Estado** — **aceite** (autor 2026-05-26); v1 congeladas.

**Defaults aceites:** plantéis COPIAR + template época anterior; RF-OPC-10
menu separado; retenção trilho `[param]` até L6-res; presença por evento.

**Próximo chat previsto:** `14.modelo-de-dados.md`.

---

## Onda 04 — `14.modelo-de-dados.md` v1 (núcleo)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `14.modelo-de-dados.md` v1, `uml/er-nucleo-v1.puml`,
  `2-arquitetura-design/_processo/.ondas/04.plano.md`.
- Entrada: plano «Onda 04 Modelo dados»; `13.001`, `13.004`, `13.005` aceites;
  `12` §6; `classes-dominio.puml`; `05c` §2.

**Prompt-pivô.**

> Implementar onda 04 — `14.modelo-de-dados.md` v1: ER + Prisma preliminar
> (Organização, Temporada, Auditoria, FKs temporais). Sem código em `backend/`.

**Decisões metodológicas.**

1. **v1 parcial** — 11 áreas `05c` completas em v2+; núcleo desbloqueado por L1/L4/L5.
2. **UUID** em todas as PKs; `snake_case` em BD via `@map`.
3. **`Delegacao.tipo`** — absorve `DelegacaoTreino`; capabilities em `DelegacaoPermissao`.
4. **`temporada_id`** — catálogo explícito §5; índice parcial `activa` em migração Etapa 3.
5. **Estado** — **aceite** (autor 2026-05-26); defaults §8.1 aceites sem alteração.

**Próximo chat previsto:** `14` v2 ou onda 05 ADRs L2+L3.

---

## Onda 05 — ADRs L2 + L3 (funcionalidades opcionais + backups)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `13.002.funcionalidades-opcionais.md` v1,
  `13.003.backups.md` v1, `2-arquitetura-design/_processo/.ondas/05.plano.md`.
- Entrada: plano «Onda 05 ADRs L2+L3»; `14` v1 aceite; `12` §5–§6;
  `05c` §7; `06` RF-BAR-14/15, RF-AUD-07/08/09.

**Prompt-pivô.**

> Implementar onda 05 — ADRs L2 (flags em BD) e L3 (backups locais sidecar).
> Sem código.

**Decisões metodológicas.**

1. **L2** — Tabela `FuncionalidadeOpcional` + `FeatureFlagService`; seed
   `bar.stock_aproximado`, `bar.pos_completo`; painel admin sistema (RF-AUD-09)
   + toggles bar admin clube (RF-BAR-14).
2. **L3** — Sidecar cron no compose; `pg_dump` + tarball uploads;
   retenção seed 7 diários + 4 semanais; metadados `RegistoBackup`.
3. **Estado** — **aceite** (autor 2026-05-26); v1 congeladas.

**Defaults aceites:** dual UI flags; 403 endpoints opcionais; retenção 7+4;
`RegistoBackup`; sidecar compose.

**Próximo chat previsto:** `14.modelo-de-dados.md` v2.

---

## Onda 06 — `14.modelo-de-dados.md` v2 (FIN + PAG + BAR + OPC + L2 + L3)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-26.
- Artefactos: `14.modelo-de-dados.md` v2, `uml/er-domino-v2.puml`,
  `2-arquitetura-design/_processo/.ondas/06.plano.md`.
- Entrada: plano onda 06; ADRs L1–L5 + L2 + L3 aceites; `14` v1; `06` §3.4–§3.8.

**Prompt-pivô.**

> Implementar onda 06 — `14` v2: materializar FIN, PAG, BAR, OPC MVP,
> `FuncionalidadeOpcional`, `RegistoBackup`. Sem código.

**Decisões metodológicas.**

1. **Delta incremental** — v1 congelado; v2 adiciona §3.7–§3.11 + Prisma append.
2. **`EventoCampo` single-table** — discriminador jogo/treino/outro.
3. **Origem polimórfica** — `LancamentoFinanceiro` e `ItemConciliacao`.
4. **Fila tesoureiro unificada** — `ItemConciliacao` para PD + bar.
5. **OPC corte MVP** — presenças, convocatória, confirmação; avançado v3.

**Estado:** **aceite** (autor 2026-05-26) — v2 congelada; defaults §8.1 confirmados.

**Próximo chat previsto:** `15.api.md` (OpenAPI preliminar).

---

## Onda 07 — `15.api.md` v1 + OpenAPI

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-27.
- Artefactos: `15.api.md` v1, `openapi/mcfc.openapi.yaml`, `.ondas/07.plano.md`.
- Entrada: plano onda 07; `14` v3 + `12` v2 aceites; ADRs L1–L5 + 13.008.

**Prompt-pivô.**

> Implementar onda 07 — especificação OpenAPI preliminar: convenções
> transversais, catálogo por módulo, mapa UC demo, stubs RGPD/EXT deferred.
> Sem código.

**Decisões metodológicas.**

1. **YAML como fonte máquina** — Markdown referencia paths, não duplica OpenAPI integral.
2. **Envelope `{ sucesso, dados, erro }`** — alinhado a PWA e demo.
3. **Stubs 501** para UC-RGP-01 / UC-EXT-02 até `14` v4.
4. **Prefixo `/campo`** para operação de campo (tag NestJS).

**Estado:** **aceite** (autor 2026-05-27) — v1 congelada.

**Próximo chat previsto:** `16.ui.md` (wireframes).

---

## Onda 08 — `16.ui.md` Checkpoint A

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-27.
- Artefactos: `16.ui.md` v1.1 §1–§4, Ap. A; `.ondas/08.plano.md`; `ui/README.md`.
- Entrada: `15` v1 aceite; `12` v2; `14` v3; ADRs L1–L5 + 13.008.

**Prompt-pivô.**

> Checkpoint A — inventário 64 ecrãs, shell, princípios UX, rotas planas;
> validação autor das 5 decisões Ap. A. Sem Figma/PNG completos (B/C).

**Decisões metodológicas (Ap. A, fechadas).**

1. **64 IDs** — sem corte a SHL/CFG/AUD.
2. **Rotas planas** — sem prefixo `/app`.
3. **`UI-PAG-07`** — fluxo sócio expandido (§6.8).
4. **COM** — 2 wireframes deferred com contrato TBD.
5. **TRN** — frames separados por estado editor (vazio/422/OK).

**Estado:** Checkpoint A **aceite** (autor 2026-05-27); documento `em revisão`.

**Próximo chat previsto:** Checkpoint B — Figma `00`–`01` + módulos demo + PNG parciais.

---

## Onda 08 — Checkpoints B/C (protótipo estático)

**Cabeçalho.**

- Modelo: Claude Opus / Composer (continuação sessão `polished-sniffing-storm`).
- Plataforma: Claude Code CLI + Cursor.
- Data: 2026-05-27.
- Artefactos: 48 PNG em `2-arquitetura-design/ui/exports/`; `16.ui.md` v1.2;
  `ui/README.md`; governação Etapa 2.
- Entrada: Checkpoint A aceite; plano `polished-sniffing-storm.md`.

**Prompt-pivô.**

> Substituir Figma por protótipo React + Playwright; roteiro demo 16 passos;
> pipeline `screenshot-all.mjs`; documentar §7–§9; manter `em revisão` até autor.

**Decisões metodológicas.**

1. **Figma opcional** — e-mail professora + falha MCP; entregável = PNG estático.
2. **Protótipo isolado (histórico)** — não promove para `frontend/` (Etapa 3); código removido 2026-05-28.
3. **48 PNG** — shell (14) + roteiro (~34); TRN-02 em 3 estados; PAG-07 em 3 superfícies.
4. **Sem ADR** — método de entrega UI, não arquitectura.

**Estado:** Checkpoints B/C **aceite** (autor 2026-05-27); `16.ui.md` v2 `estado: aceite`; Onda 08 fechada.

**Próximo chat previsto:** `17.estrategia-testes.md` (Onda 09).

---

## Onda 09 — `17.estrategia-testes.md` v1.1 (fechada)

**Cabeçalho.**

- Modelo: Composer (Cursor).
- Plataforma: Cursor IDE.
- Data: 2026-05-27.
- Artefactos: `2-arquitetura-design/17.estrategia-testes.md` v1.1; `.ondas/_arquivo/09.plano.md`.
- Entrada: Onda 08 fechada; `16` §7; `15` §6; ADRs L1–L5 + `13.008` cenários.

**Prompt-pivô.**

> Onda 09 — estratégia de testes alto nível: pirâmide, `MCFC-T-*`, matriz UI↔API↔demo,
> consolidar cenários ADR, NFRs críticos, métricas Etapa 4; sem código em `src/`.

**Decisões metodológicas.**

1. **`17` ≠ `22`** — design vs plano executável Etapa 4.
2. **Ordem demo canónica** — `15` §6 (incl. TRN 7b/7c), não só `09` §3 curto.
3. **38 cenários ADR** — índice §5 por referência, sem duplicar texto integral.
4. **Playwright E2E** — roteiro 16 passos + amostra ~10 RF críticos fora do demo (Ap. B3).
5. **Métrica 80 % RF** — global no monorepo, não mínimo por módulo (Ap. B2).
6. **Passos 14–15** — DMO+INS até ADRs L6/L7 (Ap. B4).
7. **Protótipo** — PNG opcional no relatório Etapa 4; baseline Etapa 3 se útil; `src/frontend` pode diverir (Ap. B5).
8. **Etapa 3** — Auth primeiro módulo com testes (Ap. B6).

**Ap. B (autor 2026-05-27):** B1 convenção `MCFC-T-*` · B2 A global · B3 B demo+amostra · B4 Sim DMO+INS · B5 Sim PNG · B6 A Auth.

**Estado:** v1.1 **`aceite`**; Onda 09 **fechada**.

**Próximo chat previsto:** Etapa 3 — `18.setup` + Auth; ADRs L6/L7.

---

## Fecho `12.arquitetura.md` v1 (2026-05-26)

Validação do autor. Artefacto congelado; diagramas C4 corrigidos para
PlantUML nativo (sem stdlib C4-PlantUML). Checklist: `12` → `[x]`.
