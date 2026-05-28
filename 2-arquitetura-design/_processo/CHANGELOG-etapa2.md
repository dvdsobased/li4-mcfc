# CHANGELOG — Etapa 2 (Arquitetura e Design)

> Marcos compactos para rastreabilidade. **Não** é entrada obrigatória
> em cada chat — consultar só para histórico. Estado operacional:
> `CLAUDE.md` §4 e `2-arquitetura-design/_processo/.onda-atual.md`.

---

- **2026-05-28** — **Remoção `docs/prototype/`:** código do protótipo Vite/React da Etapa 2
  retirado do repositório; evidência visual mantida em `2-arquitetura-design/ui/exports/` (48 PNG);
  assets estáticos (`emblema.png`, `favicon.svg`, `icons.svg`) em `src/frontend/public/`;
  implementação UI canónica em `src/frontend/`.

- **2026-05-27** — **Onda H2 — alinhamento design ↔ implementação:** [`14.modelo-de-dados.md`](../14.modelo-de-dados.md)
  **v4** — §3.13 RGPD (`13.006`), §3.14 Federativo (`13.007`); nota `RegistoBackup` sidecar
  (fora de Prisma). [`15.api.md`](../15.api.md) **v2** + [`openapi/mcfc.openapi.yaml`](../openapi/mcfc.openapi.yaml)
  — RGPD/FED `implemented`; aliases NestJS (`entregas`, `mbway`, `/tatica/*`, confirmacoes por evento).
  [`12.arquitetura.md`](../12.arquitetura.md) §14 Fecho Etapa 2. ADRs L6/L7 já aceites; protótipo canónico
  `docs/prototype/`.

- **2026-05-27** — **Onda 09 fechada:** [`17.estrategia-testes.md`](../17.estrategia-testes.md)
  v1.1 `estado: aceite` — Ap. B: `MCFC-T-*`; 80 % RF global monorepo; E2E demo + ~10 RF
  críticos; DMO+INS passos 14–15; PNG protótipo opcional (Etapa 4 / baseline Etapa 3);
  Auth primeiro módulo com testes (Etapa 3). Plano em `.ondas/_arquivo/09.plano.md`.
  Checklist estratégia testes `[x]`. **Seguinte (histórico):** Etapa 3 — ver `CHANGELOG-etapa3.md`.

- **2026-05-27** — **Onda 09 entrega v1:** [`17.estrategia-testes.md`](../17.estrategia-testes.md)
  v1 `estado: rascunho` — pirâmide Jest/Playwright, convenção `MCFC-T-*`, matriz demo
  (18 linhas §4), cenários ADR (38 linhas §5), NFR críticos, métricas `rastreabilidade` §5.
  Plano [`.ondas/09.plano.md`](.ondas/09.plano.md). Checklist estratégia testes `[~]`.
  **Pendente:** Ap. B autor → `aceite` e fecho onda 09.

- **2026-05-27** — **Housekeeping** Etapa 2→3: CHANGELOG canónico em `docs/`;
  `src/backend` + `src/frontend` (stubs); `docs/prototype/` congelado; `docker-compose.yml`
  na raiz; `.gitignore` graphify cache; PNG órfãos em `docs/prototype/scripts/_arquivo/shell/`.

- **2026-05-27** — Onda 08 **fechada**: Checkpoints B/C **aceites** (autor).
  `16.ui.md` v2 `estado: aceite`; protótipo `docs/prototype/` +
  **48 PNG** em `2-arquitetura-design/ui/exports/` (método protótipo substitui Figma B/C;
  §1.1). Plano em `.ondas/_arquivo/08.plano.md`. Checklist Design UI `[x]`.
  **`17.estrategia-testes.md` desbloqueado.**

- **2026-05-27** — Onda 08 **entrega técnica B/C**: protótipo `docs/prototype/`
  (Vite/React, roteiro demo), pipeline Playwright (`screenshot-all.mjs`,
  `npm run screenshots:full`), **48 PNG** em `2-arquitetura-design/ui/exports/`,
  `16.ui.md` v1.2 (§7–§9, Ap. B protótipo). Figma substituído por código+PNG.
- **2026-05-27** — Onda 07 **fechada**: `15.api.md` v1 + `openapi/mcfc.openapi.yaml` aceites.
- **2026-05-27** — Onda 08 Checkpoint A **aceite**: `16.ui.md` v1.1 §1–§4, inventário 64
  ecrãs, Ap. A (5 decisões autor: IDs, rotas planas, sócio §6.8, COM×2, TRN frames).
  Documento `estado: em revisão`; onda 08 continuou (B/C). Checklist Design UI `[ ]` até Checkpoint C.
- **2026-05-27** — Onda 07: `15.api.md` v1 + `openapi/mcfc.openapi.yaml`
  (convenções REST, `X-MCFC-Contexto`, ~70 operações MVP, stubs RGPD/EXT deferred).
  Gate: `14` v3 + `12` v2 marcados aceites. **`16.ui.md` desbloqueado.**
- **2026-05-26** — Sub-onda 4: `14.modelo-de-dados.md` v3 (§3.11 Tático & Treino;
  `er-domino-v2.puml` v2; `c4-contentores.puml` 12 módulos); `12.arquitetura.md` v2.
  **`15.api.md` desbloqueado.**
- **2026-05-26** — Sub-onda 2: remediação Etapa 1 — `05c` v4, `06` v14 (+§3.12 TRN),
  `08` v1.2, `09` v1.3. Total 191+10 RFs; 42 US; 31 UC.
- **2026-05-26** — Sub-onda 3 **concluída**: `10.uml.md` v3 + `11.srs.md` v1.2 + `uml/classes-dominio.puml`
  (junction `ExercicioEvento`) + `uml/componentes.puml` (nota Tactical Editor) + `uml/seq-uc-opc-07-criar-esquema-tatico.puml`
  (novo). ADR `13.008` bump v1.1 (clarificação cardinalidade N..M). Entrada em `CHANGELOG-etapa1.md`.
  Próximo: Sub-onda 4 — `14.modelo-de-dados.md` v3 + `12.arquitetura.md` v2.
- **2026-05-26** — ADR `13.008` **aceite** (A1 — Sub-onda 1 concluída): módulo Tático & Treino
  escalado para MVP — editor visual nativo (JSONB payload), catálogo de exercícios com
  geometria; animação OOS. Motivo: auditoria inter-etapas revelou incoerência entre Etapa 1
  (RF-OPC-07/20 como MVP) e `14:681` (táctica → v3). Etapa 1 a reabrir (sub-ondas 2–3);
  `14` v3 pendente (sub-onda 4); `15.api.md` bloqueado até sub-onda 4 concluída.
- **2026-05-26** — Fecho onda 06: `14.modelo-de-dados.md` v2 **aceite**
  (FIN+PAG+BAR+OPC+L2/L3; `uml/er-domino-v2.puml`). Próximo: `15.api.md` (bloqueado).
- **2026-05-26** — Entrega onda 06: `14.modelo-de-dados.md` v2 **proposto**
  (FIN+PAG+BAR+OPC+L2/L3; `uml/er-domino-v2.puml`). Próximo: validação autor.
- **2026-05-26** — Fecho onda 05: ADRs L2 `13.002` + L3 `13.003` v1 **aceite**
  (flags BD + sidecar backups). Próximo: `14` v2.
- **2026-05-26** — Entrega onda 05: ADRs L2 `13.002` + L3 `13.003` v1 proposto.
- **2026-05-26** — Fecho onda 04: `14.modelo-de-dados.md` v1 **aceite**
  (ER núcleo L1+L4+L5 + Prisma preliminar; `uml/er-nucleo-v1.puml`).
  Próximo: `14` v2 ou ADRs L2+L3.
- **2026-05-26** — Entrega onda 04: `14.modelo-de-dados.md` v1 proposto.
- **2026-05-26** — Fecho onda 03: ADRs L4 `13.004` + L5 `13.005` v1 **aceite**
  (rollover por domínio; trilho append-only). Próximo: `14.modelo-de-dados.md`.
- **2026-05-26** — Entrega onda 03: ADRs L4 + L5 v1 proposto.
- **2026-05-26** — Fecho onda 02: ADR L1 `13.001.modelo-permissoes.md` v1
  **aceite** (RBAC + scopes; C2 absorvido). Próximo: onda 03 — L4 + L5.
- **2026-05-26** — Fecho `12.arquitetura.md` v1 (validação autor).
  Diagramas C4 reescritos em PlantUML nativo (compatível extensão 1.2021.x).
  Próximo: onda 02 — ADR L1.
- **2026-05-26** — Arranque formal da Etapa 2 (onda 01): bootstrap de
  governação (`2-arquitetura-design/_processo/.ondas/`, `13.adrs/README.md`,
  `prompts-llm/etapa2.prompts.md`); `12.arquitetura.md` v1 (visão C4 L1–L3 +
  vistas 4+1 referenciadas); diagramas `2-arquitetura-design/uml/c4-contexto.puml`
  e `c4-contentores.puml`. Próximo: ADR L1 (`13.001.modelo-permissoes.md`).
