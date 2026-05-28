# CHANGELOG — Etapa 1 (housekeeping)

> Marcos compactos para rastreabilidade. **Não** é entrada obrigatória
> em cada chat — consultar só para histórico. Estado operacional:
> `CLAUDE.md` §4.

---

- **2026-05-14** — Normalização da pasta `prompts-llm/` (curados +
  política em `00.metodologia.md`); v4 de `02.stakeholders.md`
  ("N PDs co-existentes"); commit `632de16` consolida Etapa 1
  até 05b.06.
- **2026-05-15** — Encerramento da cascata pós-v2 de `05b.07` e
  `05b.08`: rename "pelouro" → "área de responsabilidade" em
  `02.stakeholders.md` (4), `05b.01` (2) e `05b.02` (2), com
  nota cruzada preservada em `02 §S04`; curado de §05b.07 e
  §05b.08 em `etapa1.entrevistas.prompts.md` v2; entrada
  correspondente em `00.metodologia.md §2.3`; export do raw
  Claude Code para `05b.07-08-s13-bar-e-sintese-administrativa.session.jsonl`;
  v3 de `05a` (passos 3/4 marcados concluídos; passo 7
  "Compilação 05b" removido por absorção em 05c).
- **2026-05-20** — Encerramento de `05b.09`: personas + cenários
  (S03, S04, S07, S09a, S09b, S11), 34 necessidades `N-Sxx-yy`
  emitidas; v2 refinou N-S09b-02 (prazo de reversão de confirmação
  do menor como atributo do evento, não parâmetro global); C4
  em §4.1 do artefacto fechada. Nota meta em `etapa1.entrevistas.prompts.md`
  §05b.09 e entrada em `00.metodologia.md §2.3`.
- **2026-05-20** — Encerramento de `05b.10`: análise documental — 6
  fontes (S14, S16, S17, S18, RGPD, releitura 01), 26 necessidades
  emitidas (N-S14-01..08, N-S16-01..04, N-S17-01..03, N-S18-01..05,
  N-RGPD-01..02, N-DOM-01..04). C1 de `05b.09` resolvida em baseline;
  L6 parcialmente resolvida (seed definida em N-RGPD-01); L7
  parcialmente resolvida (N-S14-06/07/08 definem comportamento alerta).
  Fase de eliciação (05b completa) encerrada; próxima sub-etapa: 05c.
- **2026-05-21** — Encerramento de `05c.sintese-de-necessidades.md` v1:
  síntese das 296 necessidades de 10 peças `05b.01..10` em 11 áreas
  funcionais §3.1–§3.11; 11 princípios estruturais §2; 296 IDs ativos
  (`N-S02-25` removida); L8 resolvida com Opção A; 7 conflitos fechados
  em §4.1; L6/L7 residuais → ADR Etapa 2; criado por
  subagent-driven-development (`arranca-snoopy-hamming.md`).
- **2026-05-25** — Fechamento do formato base de `06` (v2-formato-fechado);
  ondas §3.2..§3.10 (v3–v11); **188 RFs** cumulativos; R7 e R8 em §1.5.
- **2026-05-25** — Workflow: cadência por onda; `CHANGELOG-etapa1.md`;
  `.onda-atual.md`; rules `.cursor/rules/mcfc-*.mdc`; metadados
  `antecede`/`segue` corrigidos; `05c` v2 (contagens + N-S02-16/17);
  fecho `06` §3.11 + Apêndices B/C + §4–§6.
- **2026-05-25** — Alinhamento enunciado LI4: `06` v12 materializado
  (198 RFs, Apêndice B 255 linhas); `docs/0-enquadramento/checklist-enunciado.md`,
  `docs/0-enquadramento/metodologia-governa.md`, `docs/0-enquadramento/rastreabilidade.md`,
  `1-requisitos/ROADMAP-08-11.md`; `relatorio/esqueleto.typ`; `CLAUDE.md`
  §4.3 → `07` em curso.
- **2026-05-25** — Fecho `07.requisitos-nao-funcionais.md` v1: **34 NFR**
  (convenção `NFR-<CAT>-NN`, 12 categorias); cobertura 28+6 canónicas `→ 07`
  (6 ausentes do Apêndice B v12 do `06` cobertas em Apêndice A do `07`);
  `0-enquadramento/rastreabilidade.md` atualizado; `.onda-atual.md` → onda `08`.
- **2026-05-25** — **Congelamento** de `07` v1 (validação §5.3 fechada:
  métricas demo, offline→ADR, split RGPD, Pós-MVP). Não reabrir sem CHANGELOG.
- **2026-05-25** — `08.user-stories.md` v1: **37 stories** em 12 papéis MVP
  (`US-Sxx-NN`); rastreio a `RF-*` e `NFR-*` onde relevante; `.onda-atual.md`
  → onda `09`.
- **2026-05-25** — **Congelamento** de `08` v1 (§5.1: export FIN+NFR-INT,
  S04 omitido, 37 US, bar 3/5 cliques). Não reabrir sem CHANGELOG.
- **2026-05-25** — `09.casos-de-uso.md` v1: **24 UC** MVP (`UC-<ÁREA>-NN`);
  roteiro demo Docker §3; rastreio US/RF; `.onda-atual.md` → onda `10`.
- **2026-05-25** — **Congelamento** de `09` v1 (§5.1: 24 UC, Anexo A.1/A.2
  materializados, S04 omitido). Não reabrir sem CHANGELOG.
- **2026-05-26** — **Onda 10 fechada:** `10.uml.md` v1 + 5 `.puml` (classes
  domínio, UC-PAG-01, UC-BAR-02, UC-OPC-01, componentes); sem RF/UC/US/NFR
  novo; estreia workflow multi-agente (P1 `10.plano.md` → P3 Cursor CLI →
  P4 Claude Code); raw em `prompts-llm/_raw/cursor/10-uml.jsonl`.
- **2026-05-26** — P4 (revisão Claude Code): 3 micro-correcções cosméticas
  aplicadas — contagem de classes uniformizada para ≈25 em `10.uml.md`
  §1.2 + Apêndice A; nota a §5.2 a explicar classes sem princípio §2.x;
  remoção de note órfã `NAprof` em `classes-dominio.puml`. `plantuml
  -checkonly` mantém exit 0. **v1 congelada** — não reabrir sem CHANGELOG.
- **2026-05-26** — **Onda 11 fechada:** `11.srs.md` v1 (IEEE 29148);
  matriz Apêndice E (230 linhas); `0-enquadramento/rastreabilidade.md` anunciava v0.5.
- **2026-05-26** — **Onda 12 — auditoria e fecho da Etapa 1** (P3 Cursor):
  - **T0:** contagem canónica **27 UC** (`grep -oE 'UC-[A-Z]{3}-[0-9]{2}'
    1-requisitos/09.casos-de-uso.md | sort -u | wc -l` → 27); corrigidos
    metadados em `09` (v1.1) que declaravam 24; SRS mantido (já 27).
  - **T1:** `classes-dominio.puml` — `Pessoa <|-- Utilizador` → associação
    `0..1` + nota `05c §2.9`; atributos em Atleta, Plantel, Convocatoria,
    Jogo, Treino; `Notificacao` → `Pessoa`.
  - **T2–T5:** +7 `.puml` (uc-diagrama, 3 sequências, 2 estados, deployment).
  - **T6:** `componentes.puml` — REST API, nota PWA offline, setas Auditoria.
  - **T8:** `EncarregadoEducacao` mantida (entidade autónoma em `06 §3.3`).
  - **T9:** `0-enquadramento/rastreabilidade.md` v0.5 — ponteiro a `11` Apêndice E.
  - **T10:** cabeçalhos `05b.09`/`05b.10` (`antecede`/`segue`) registados.
  - `10.uml.md` v2; `11.srs.md` sincronizado (classes embebidas).
  - `plantuml -checkonly` exit 0 em 12 ficheiros.
  - Raw: `prompts-llm/_raw/cursor/12-auditoria.md`.
  - **Etapa 1 concluída** → transição Etapa 2.
- **2026-05-26** — **Onda 13 — auditoria e correção pós-MVP** (reabertura
  corretiva Etapa 1; P3 Cursor):
  - **Motivo:** contradição `05b.04` v3 §5.2.3 (boleias MVP) ↔ `05c+`
    (boleias Pós-MVP sem justificação); sumários numéricos incoerentes
    (`06` §6 declarava 3 Pós-MVP vs 11 no corpo; `11` idem).
  - **Promovidos a MVP:** `N-S06-19/20/21/22`, `RF-OPC-24`, `NFR-PRI-02`,
    `NFR-LEG-01` (coerência com decisão autor).
  - **Mantidos Pós-MVP (11 canónicas):** `N-S02-16/17`, `N-S04-05`
    `[condicional L1]`, `N-S12-22/28/36/37/38/40`, `N-S13-19`, `N-S16-03`;
    RFs: `RF-ORG-14`, `RF-PAG-07/29/33/34/35/36`, `RF-BAR-15`, `RF-RGP-09`,
    `RF-EXT-17`.
  - **OOS inalterados (7):** `N-S01-22`, `N-S06-04`, `N-S02-27`,
    `N-S12-44`, `N-S09b-05`, `N-S13-20`, `N-S10-13`.
  - **Recontagens:** `05c §8.2` = 11 Pós-MVP; `06` = 188 MVP + 10 Pós-MVP
    RFs; `07` = 34 MVP + 0 Pós-MVP NFRs.
  - **Artefactos:** `05c` v3, `06` v13, `07` v2, `11.srs` v1.1;
    inventário `.ondas/13.inventario.md`.
  - **Estado:** onda **fechada** (validação utilizador 2026-05-26).
- **2026-05-26** — **Fecho formal Etapa 1** (plano `.ondas/plano.md`):
  - **P1–P6:** coerência redacional — `11` §7.2 (6 sequências / 22 UC sem
    diagrama), R4 neutro (L1 ADR), `06`/`07` narrativa v13/v2, `05c` L7-residual.
  - **Boleias rastreio:** `US-S06-05`, `UC-OPC-06`; contagens **28 UC**, **38 US**;
    `uc-diagrama.puml` actualizado.
  - **Housekeeping:** `.gitignore`; `assets/emblema/` (4 PNG); `12.plano.md`
    restaurado; `13.inventario.md` renomeado.
  - **Etapa 1 concluída** → transição Etapa 2 (`12.arquitetura.md`).
  - Commits sugeridos (manual): onda 13 + governance + relatório — ver plano §3.3.
- **2026-05-26** — **Reabertura auditada — Sub-onda 2** (motivo:
  `ADR 13.008` aceite na mesma data; auditoria inter-etapas
  detetou que `RF-OPC-20` estava no MVP em `06`/`05c` mas excluído
  em `08`/`09` e diferido em `14:681`; sem RF para o catálogo de
  exercícios estruturados):
  - `05c` **v4**: §2.8 refinado (animação OOS explícita; catálogo
    de exercícios MVP; materializa ADR 13.008 D1–D6); +1 canónica
    `N-S06-23` em §3.6 (cluster 47 → 48; total 296 → 297);
    sintetizada em 05c (não emitida em 05b).
  - `06` **v14**: `RF-OPC-20` refinado com primitivos geométricos +
    referência a `ADR 13.008 D2`; nova §3.12 "Treino e drills
    estruturados" com `RF-TRN-01..03` (catálogo CRUD geometria,
    anexar a `EventoCampo`, visibilidade RBAC partilhada);
    cumulativo: MVP 188 → 191; total 198 → 201; cross-ref §3.6 ↔ §3.12.
  - `08` **v1.2**: +4 stories `US-S06-06..09` (desenhar esquema,
    partilhar, criar exercício, anexar a evento); §4.1 recontado
    (S06 4 → 9; total 37 → 42, fixa também discrepância pré-existente
    do header v1.1 que dizia 38 mas tabela §4.1 dizia 37); §4.2
    actualizado (`RF-OPC-20` sai de "sem story dedicada";
    `RF-OPC-21` continua sem story dedicada); Apêndice A US→RF
    com 4 entradas novas.
  - `09` **v1.3**: §1.2 actualizado (`RF-OPC-20` sai da exclusão;
    `RF-OPC-21` mantém-se excluído); §1.4 +área `TRN`; +UC-OPC-07
    em §2.4 (criar/editar esquema tático); nova §2.8 Treino com
    `UC-TRN-01/02` (criar exercício + anexar a evento); §4.1
    recontado (OPC 6 → 7; +TRN 2; total 28 → 31); §5.1 nota nova
    sobre módulo Tático & Treino; Apêndice A com 3 entradas novas.
  - **Não tocados:** `10.uml.md`, `uml/*.puml`, `11.srs.md`
    (sub-onda 3); `14.modelo-de-dados.md`, `12.arquitetura.md`,
    `uml/er-domino-v2.puml`, `uml/c4-contentores.puml` (sub-onda 4);
    `15.api.md` e `16.ui.md` (pós sub-onda 4).
  - **Restrições:** Tag git `etapa1-fechada` mantém-se a apontar
    para o commit de fecho formal de 2026-05-26; criação de
    `etapa1-fechada-v2` adiada para o fim da sub-onda 3 (UML+SRS
    coerentes com 13.008).
- **2026-05-26** — **Reabertura auditada — Sub-onda 3** (motivo: UML +
  SRS da Etapa 1 não refletiam `ADR 13.008`; continuação da remediação
  inter-etapas iniciada em sub-onda 2):
  - `10.uml.md` **v3**: §1.2 +escopo junction `ExercicioEvento` e
    justificação de ausência de sequências UC-TRN-01/02; §1.3 +`ADR 13.008`;
    §2.1 cardinalidade `EsquemaTatico` (0..1) vs `Exercicio` (N..M via
    `ExercicioEvento`); tabela de classes +C28 `ExercicioEvento`; §7.5 nota
    Tactical Editor diferido para sub-onda 4; §9.1 `plantuml -checkonly` executado.
  - `uml/classes-dominio.puml`: relação `EventoCampo ↔ Exercicio` alterada de
    0..1--* para N..M via `ExercicioEvento <<auditado>>`
    (`ADR 13.008 §D1 v1.1`, cenário #4); nota cruzada.
  - `uml/componentes.puml`: nota de diferimento do sub-componente
    Tactical Editor (Frontend) e submódulo Tactical (NestJS) para
    sub-onda 4 (`12.arquitetura.md` v2 + `c4-contentores.puml`).
  - `uml/deployment.puml`: volume Docker passa a "comprovativos / anexos"
    (já feito em sub-onda 3; confirmado em sub-onda 3).
  - `uml/uc-diagrama.puml`: pacote TRN + UC-OPC-07/UC-TRN-01/UC-TRN-02
    (já feito em sub-onda 2; confirmado).
  - `uml/seq-uc-opc-07-criar-esquema-tatico.puml` (**novo**): sequência
    de criação e partilha de esquema tático; validado `plantuml -checkonly`.
  - `11.srs.md` **v1.2**: §1.4.1 referências atualizadas (05c v4, 06 v14,
    08 v1.2, 10 v3); §2.4 clarificação JSONB vs volume Docker; §7.3
    descritivo + PUML embebido sem "esquemas tácticos em volume";
    §7.4 contagens 28→31 UC, 6→7 sequências, 22→24 cobertos conceptualmente;
    §8.4 §2.8 atualizado com `EsquemaTatico`/`Exercicio`/`RF-TRN-01..03`;
    §10.1 RFs 198→201, UCs 28→31, `10` v2 (12)→v3 (13); §10.3 RF=201,
    US=42, UC=31, diagramas=13; §10.4 v1.1→v1.2 + registo reabertura;
    Apêndice A +entrada "Exercício de treino" + refinação "Esquema tático";
    Apêndice C §2.8 sincronizado com `05c` v4; Apêndice E +3 linhas
    RF-TRN-01..03 + atualização RF-OPC-20 (US/UC) + total 230→233.
  - `13.adrs/13.008...md` **v1.1**: clarificação N..M em §D1; cenário #4
    refinado; entrada histórico.
  - **Não tocados:** `14.modelo-de-dados.md`, `12.arquitetura.md`,
    `uml/er-domino-v2.puml`, `uml/c4-contentores.puml` (sub-onda 4);
    `15.api.md` e `16.ui.md` (pós sub-onda 4).
  - **Estado:** sub-onda 3 **fechada** (2026-05-26).

- **2026-05-27** — **Housekeeping H1 (auditoria fecho):** sync contagens
  28→31 UC, 198→201 RF, matriz Ap. E 230→233 em `0-enquadramento/rastreabilidade.md`,
  `09` rodapé, `11` §10.4, `06`/`07`/`08`, `1-requisitos/_processo/.onda-atual.md`.
  Tag git **`etapa1-fechada-v2`** → `d3113219d16614195aa8acc23be71a28303fd83c`
  (HEAD 2026-05-27; pós-remediação sub-ondas 2–3). Tag legada `etapa1-fechada`
  permanece em commit `95888d4` (v13 / 198 RF).
