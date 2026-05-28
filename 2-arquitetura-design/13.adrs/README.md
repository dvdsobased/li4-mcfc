# 13 — Architecture Decision Records (ADRs)

> Etapa 2 — decisões arquiteturais adiadas desde a Etapa 1 (`05c §7`).
> Cada ADR fecha uma lacuna L1–L7 antes de ser absorvida por `12`, `14` ou `15`.

## Template ADR

```markdown
---
etapa: 2
sub-etapa: 13
id: 13.NNN
lacuna: Lx
propósito: <título curto>
antecede: 12.arquitetura.md
segue: 14.modelo-de-dados.md (ou artefacto relevante)
versão: v1 (AAAA-MM-DD)
estado: proposto | aceite | substituído
---

# ADR 13.NNN — <Título>

## Contexto
## Decisão
## Alternativas consideradas
## Consequências
## Rastreio (N-*, RF-*, NFR-*)
```

## Índice

| ID | Lacuna | Ficheiro | Estado | Dependências |
|----|--------|----------|--------|--------------|
| L1 | Modelo de permissões | `13.001.modelo-permissoes.md` | **aceite** (v1 2026-05-26) | `12` v1; desbloqueia `14`, `15` |
| L4 | Multi-temporada / rollover | `13.004.rollover-multi-temporada.md` | **aceite** (v1 2026-05-26) | `12` v1; `13.001`; desbloqueia `14` |
| L5 | Modelo de auditoria | `13.005.modelo-auditoria.md` | **aceite** (v1 2026-05-26) | `12` v1; `13.001`, `13.004`; desbloqueia `14` |
| L2 | Funcionalidades opcionais | `13.002.funcionalidades-opcionais.md` | **aceite** (v1 2026-05-26) | `12` v1; desbloqueia `14` v2 flags |
| L3 | Backups locais | `13.003.backups.md` | **aceite** (v1 2026-05-26) | `12` v1; `18.setup`, `docker-compose` |
| L6-res | Retenção RGPD (validação TOC) | `13.006.retencao-rgpd.md` | **aceite** (v1 2026-05-27) | seed `N-RGPD-01`; cron mensal; ZIP académico |
| L7-res | Gate federativo | `13.007.gate-federativo.md` | **aceite** (v1 2026-05-27) | consultivo default; bloqueio condicional; pdfkit |
| C2 | Permissões granulares (05b.09) | **absorvido por L1** (v1 2026-05-26) | — | L1 |

## Ordem recomendada

1. **L1** (onda 02) — `13.001` v1 **aceite** (2026-05-26).
2. **L4 + L5** (onda 03) — `13.004`, `13.005` v1 **aceite** (2026-05-26); desbloqueiam `14`.
3. **`14.modelo-de-dados.md`** — próximo artefacto nuclear.
4. **L2 + L3** (onda 05) — `13.002`, `13.003` v1 **aceite** (2026-05-26).
5. **`14.modelo-de-dados.md` v3** — **aceite** (2026-05-27).
6. **L6-res + L7-res** — `13.006`, `13.007` v1 **aceite** (2026-05-27); implementação Ondas 23–24.
7. **`15.api.md`** — v1 **aceite** (2026-05-27); ver `openapi/mcfc.openapi.yaml`.
8. **`16.ui.md`** — v2 **aceite** (2026-05-27); 48 PNG em `2-arquitetura-design/ui/exports/`.
9. **`17.estrategia-testes.md`** — v1.1 **aceite** (2026-05-27). Etapa 2 núcleo **fechado**.
10. **A1** — `13.008` módulo Tático & Treino **aceite** (2026-05-26).
