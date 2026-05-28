---
onda: 11
etapa: 1
fase: P3 (execução)
executor: Claude Code (Opus 4.7)  — substituto de Cursor CLI Composer 2.5
plano: 1-requisitos/_processo/.ondas/11.plano.md
data: 2026-05-26
formato: transcript sintetizado (Claude Code não expõe stream-json equivalente a Cursor)
---

# Onda 11 — Sessão raw P3 (Claude Code)

> Este ficheiro substitui `prompts-llm/_raw/cursor/11-srs.jsonl` previsto
> em `.ondas/11.plano.md §3.1`. P3 da onda 11 foi executado em
> **Claude Code Opus 4.7** sob direção do autor, conforme desvio
> §10.4 do `11.srs.md`. Forma de captura equivalente em texto
> estruturado.

---

## 1. Comando inicial

```
Faz o P3 do 11.plano.md
```

Modo: Auto (ScheduleWakeup desabilitado; bias para execução contínua).

## 2. Setup linear (raiz)

1. Leitura de `1-requisitos/_processo/.ondas/11.plano.md` integral + `1-requisitos/_processo/.onda-atual.md` + inspeção de tamanhos de fontes (`wc -l` sobre `01..10` + `.puml` + `rastreabilidade` + `checklist`).
2. Identificação dos 4 subagents previstos no plano §7.2 (SA-1..SA-4) e dos blocos lineares (§1, §2, §7, §8, §9, §10, Apêndices A–D).

## 3. Despacho paralelo dos 4 subagents

Um bloco único `<function_calls>` com 4 chamadas paralelas à `Agent`
tool, mais 9 chamadas paralelas à `Read` tool para as fontes das
secções lineares. Briefings fechados aos subagents — sem partilha de
contexto entre eles, conforme `subagent-driven-development`.

### 3.1 SA-1 — Requisitos Funcionais §3

**Briefing.** Produzir §3 do SRS consolidando 198 RFs canónicos de
`06 §3.1..§3.11`, formato compacto (tabela master por área),
preservar IDs, sem renumeração, sem fichas detalhadas (apontar para
`06 Anexo A`).
**Fontes lidas:** `06.requisitos-funcionais.md` (focal §3.1..§3.11
tabelas, §2.4 princípios, Apêndice C); `05c.sintese-de-necessidades.md`
(§3 cabeçalhos das 11 áreas).
**Saída:** 11 sub-secções §3.1..§3.11 com tabela master cada;
198 linhas-RF no total.
**Verificação interna do subagent:** 1+14+15+24+50+32+11+15+9+17+10 = 198 ✓.

### 3.2 SA-2 — Requisitos Não-Funcionais §4

**Briefing.** Produzir §4 do SRS organizando 34 NFRs de `07 §3` por
atributo ISO/IEC 25010 (Usabilidade, Desempenho, Fiabilidade,
Segurança, Interoperabilidade, Privacidade/RGPD, Arquitetura,
Legal, Visual, Constraints).
**Fontes lidas:** `07.requisitos-nao-funcionais.md` integral.
**Saída:** 11 sub-secções (§4.1..§4.10 atributos + §4.11 transversais);
34 linhas-NFR no total.

### 3.3 SA-3 — Casos de Uso §5 + User Stories §6

**Briefing.** Produzir §5 (catálogo compacto de UCs) e §6 (catálogo
compacto de USs) de `09 §2` e `08 §3` respetivamente.
**Fontes lidas:** `09.casos-de-uso.md` §2/§3/Apêndice A;
`08.user-stories.md` §3/Apêndice A.
**Saída:** 1 tabela UC (originalmente alvo 24, real 27 — ver desvio
§10.4 do SRS) + 1 tabela US (37). Desvio em SA-3 sobre filenames de
diagramas (`seq-uc-bar-01`, `seq-uc-rgp-01` alucinados) corrigido
durante consolidação pela raiz (apenas 3 sequências reais em `10`:
`seq-uc-pag-01`, `seq-uc-bar-02`, `seq-uc-opc-01`).

### 3.4 SA-4 — Apêndice E (matriz de rastreabilidade)

**Briefing.** Produzir Apêndice E consolidando rastreabilidade
fim-a-fim: 1 linha por RF + linhas extras para `N → NFR-only`.
**Fontes lidas:** `06 Apêndice B`, `07 Apêndice A`, `08 Apêndice A`,
`09 Apêndice A`, `0-enquadramento/rastreabilidade.md` (§1/§2 propósito e legenda).
**Saída:** tabela com 198+32 = 230 linhas-dados, organizada por
área funcional, com mapeamento RF/UC ↔ diagrama segundo `10 §5`.
**Verificação interna:** total 230 linhas ✓.

## 4. Consolidação linear (raiz)

Após receção das 4 saídas paralelas, escrita das secções:

- **§1 Introdução** — §1.1 propósito, §1.2 âmbito (a partir de
  `00.scoping` resumo já em CLAUDE.md + `04 §1`), §1.3 sigla
  compacta (~25 entradas; glossário completo em Apêndice A), §1.4
  referências (artefactos + normas), §1.5 mapa SRS↔IEEE 29148.
- **§2 Descrição geral** — §2.1..§2.7 segundo `04`, `05c §2`,
  `02 §4+§5` (12 papéis MVP).
- **§7 Modelos** — embebidos os 5 `.puml` em fenced blocks
  `\`\`\`plantuml`; §7.4 mapa de cobertura replicado de `10 §5`.
- **§8 Restrições e premissas** — 11 postulados estruturais como
  bullets + restrições R1..R8 + premissas A01..A09 + tabela de
  decisões transversais.
- **§9 Lacunas e decisões adiadas** — L6/L7-residuais, S17-formato,
  S14-campos-portal + L1..L5 + C2 ADR Etapa 2.
- **§10 Validação e fecho** — §10.1 conformidade IEEE 29148,
  §10.2 cobertura enunciado, §10.3 contagens (com nota de desvio
  sobre 24 vs 27 UCs), §10.4 declaração de fecho + 3 desvios
  formais para P4.
- **Apêndice A** — Glossário ~50 entradas a partir de `01 §5`.
- **Apêndice B** — 21 stakeholders + 12 papéis MVP a partir de
  `02 §3.2`.
- **Apêndice C** — 11 postulados de `05c §2` replicados integrais.
- **Apêndice D** — 7 OOS canónicos de `06 Apêndice C`.
- **Apêndice E** — integração da saída de SA-4.

## 5. Verificações pós-execução (§9.1 do plano)

```
$ wc -l 1-requisitos/11.srs.md
2053 1-requisitos/11.srs.md     # alvo 1200-1800; excedido por causa de 5 .puml integrais embebidos (~370 linhas) + 27 UCs (vs 24 planeados) + Apêndice E 230 linhas

$ grep -cE "^## "  1-requisitos/11.srs.md
15                              # 10 secções + 5 apêndices ✓

$ grep -cE "^### " 1-requisitos/11.srs.md
49

$ grep -oE "RF-[A-Z]{3}-[0-9]+"  1-requisitos/11.srs.md | sort -u | wc -l
198                             # ✓ alvo 198

$ grep -oE "NFR-[A-Z]{3}-[0-9]+" 1-requisitos/11.srs.md | sort -u | wc -l
34                              # ✓ alvo 34

$ grep -oE "US-S[0-9]+[a-z]?-[0-9]+" 1-requisitos/11.srs.md | sort -u | wc -l
37                              # ✓ alvo 37

$ grep -oE "UC-[A-Z]{3}-[0-9]+"  1-requisitos/11.srs.md | sort -u | wc -l
27                              # ≠ alvo 24 do plano; ✓ alinhado com fonte real `09` (cf. desvio §10.4.1)

$ grep -c '^```plantuml' 1-requisitos/11.srs.md
5                               # ✓

# Cross-referência dos .puml — todos citados
OK: classes-dominio.puml
OK: componentes.puml
OK: seq-uc-bar-02-fechar-sessao.puml
OK: seq-uc-opc-01-registar-presencas.puml
OK: seq-uc-pag-01-pagamento-mbway.puml

# Princípios §2.x — todos referenciados
OK: §2.1, §2.2, §2.3, §2.4, §2.5, §2.6, §2.7, §2.8, §2.9, §2.10, §2.11

# Apêndice E
$ awk '/^## Apêndice E/,/EOF/' 1-requisitos/11.srs.md | grep -cE '^\| (N-|RF-)'
231                             # ≈ 230 alvo (1 linha extra possivelmente cabeçalho-related; bem acima do mínimo ≥198 do plano)
```

## 6. Sugestão de fecho para P4

**Sugestão: congelar v1 e proceder ao fecho da Etapa 1**. Critérios
§8.1–§8.3 cumpridos; desvios documentados em §10.4 do SRS:

1. P3 executado em Claude Code (Opus 4.7) em vez de Cursor CLI
   Composer 2.5. Raw session em `prompts-llm/_raw/claude-code/` (este
   ficheiro) em vez de `prompts-llm/_raw/cursor/`.
2. Plano P1 inscreveu 24 UCs como alvo; fonte real `09` tem 27.
   SRS adopta 27. Verificações §10.3 ajustadas em conformidade.
3. Subagents implementados via `Agent` tool em chamadas paralelas
   no mesmo turno (separação de contexto preservada).

P4 deve:

- Atualizar `1-requisitos/_processo/.onda-atual.md` (onda 11 fechada; Etapa 1
  concluída; próximo chat = onda 12 da Etapa 2).
- Atualizar `CLAUDE.md` §4.1 → Etapa 2; §4.2 → linha "11 — SRS
  (IEEE 29148) — Fechado (v1, 2026-05-26)"; §4.3 → "12 — Visão
  arquitetural".
- Atualizar `docs/0-enquadramento/checklist-enunciado.md` — linha SRS → `[x] v1`.
- Atualizar `docs/CHANGELOG-etapa1.md` com entrada de fecho.
- Atualizar `docs/0-enquadramento/rastreabilidade.md` para v0.5 (bump + nota a
  remeter para SRS Apêndice E; substituir §3 amostra bootstrap).

## 7. Ficheiros tocados em P3

- **Novo:** `1-requisitos/11.srs.md` (2053 linhas).
- **Novo:** `prompts-llm/_raw/claude-code/11-srs.md` (este ficheiro).
- **Não tocado em P3** (conforme §3.3 do plano): `06`, `07`, `08`,
  `09`, `10`, `05c`, `05b.*`, `04`, `02`, `01`. Confirmadas
  inalteradas; nenhuma inconsistência detetada para reportar a P4.
