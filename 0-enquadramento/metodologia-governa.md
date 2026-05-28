# Metodologia de governação e validação — MCFC / LI4

> Etapa transversal. Alinha com
> [`0-enquadramento/enunciado-trabalho-pratico.md`](enunciado-trabalho-pratico.md) §5
> (governação, validação, responsabilidade técnica).
> Versão: 1 (2026-05-25).

---

## 1. Princípio

O LLM é agente de apoio; o **autor** mantém responsabilidade técnica e
académica. Nenhum artefacto “congela” sem critério verificável ou
validação explícita.

---

## 2. Papéis

| Papel | Responsabilidade |
|-------|------------------|
| **Autor (engenheiro)** | Valida factos MCFC; decide trade-offs; aprova fecho de ondas |
| **LLM (agente)** | Deriva artefactos a partir de fontes no repo; assinala `[assunção]` |
| **Banca (avaliação)** | Avalia rastreio, método e demonstração — não validação operacional do clube |

---

## 3. Critérios de fecho por tipo de artefacto

| Tipo | Critério de fecho | Evidência |
|------|------------------|-----------|
| Entrevista `05b` | Autor confirma plausibilidade; necessidades com ID `N-*` | Ficheiro fechado + entrada em `prompts-llm/` |
| Síntese `05c` | IDs canónicos cobertos; conflitos em §4 documentados | Revisão cruzada das peças `05b` |
| RF `06` | Apêndice B: 100 % canónicas MVP/Pós-MVP com disposição; contagem §6 coerente | Apêndice B + contagem §6 |
| NFR `07` | Cada `→ 07` do Apêndice B de `06` tem NFR-ID | Tabela em `07` |
| SRS `11` | Rastreio a RF/NFR/UC; conformidade IEEE 29148 | Matriz `0-enquadramento/rastreabilidade.md` |
| Código Etapa 3 | Testes verdes; demo Docker; ADRs L1–L5 resolvidos | CI local + `21.demo.md` |
| Etapa 4 | Cobertura alvo; verificação SRS; ISO 25010 | `24.relatorio-qualidade.md` |

---

## 4. Reabertura (exceção ao congelamento)

1. Motivo declarado (bug de rastreio, auditoria, feedback banca).
2. Entrada em [`../1-requisitos/_processo/CHANGELOG-etapa1.md`](../1-requisitos/_processo/CHANGELOG-etapa1.md) ou CHANGELOG da etapa.
3. Patch **cirúrgico** (delta documentado); sem re-derivar ondas fechadas salvo falha da auditoria.
4. Atualizar `rastreabilidade.md` se IDs mudarem.

Ondas `06` §3.2–§3.10: congeladas; reabrir só com auditoria que prove lacuna no Apêndice B ou no inventário canónico mais recente em `.ondas/`.

---

## 5. Validação de factos MCFC

Hierarquia (igual a `CLAUDE.md` §3.6):

1. Artefactos e enunciado no repo.
2. Conhecimento real do autor — perguntar.
3. Invenção com flag `[assunção]` ou `[assunção a validar]` no artefacto.

---

## 6. Rasto LLM (entrega LI4)

- **Curado:** `prompts-llm/etapa<N>.prompts.md` — prompts-pivô e iterações.
- **Raw:** `prompts-llm/_raw/` — evidência primária, não citar no relatório.
- **Auto-memory** Claude Code: fora de `prompts-llm/`; mencionar como limite em `00.metodologia.md` §6.

---

## 7. Workflow por chat (resumo)

1. Ler `2-arquitetura-design/_processo/.onda-atual.md` (Etapa 2+) ou inventário `1-requisitos/_processo/.ondas/` + `CLAUDE.md` §4 + checklist enunciado.
2. Ler **lista fechada** de ficheiros da onda.
3. Produzir v1 → pontos de validação → autor “congela” ou corrige.
4. Atualizar CHANGELOG, `prompts-llm/`, `.onda-atual.md`, `0-enquadramento/checklist-enunciado.md`.
