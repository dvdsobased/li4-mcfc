# Matriz de rastreabilidade (V-model)

> Artefacto vivo: regras e métricas; matriz consolidada no SRS.
> Versão: v0.7 (2026-05-27) — pós-fecho Etapa 1 (31 UC, 201 RF); housekeeping H1.

---

## 1. Propósito

Demonstrar encadeamento exigido pelo enunciado (etapas sequenciais) e
suportar verificação SRS / ISO 25010 na Etapa 4. **Não duplicar** o
Apêndice B do `06` — este ficheiro liga **artefactos jusante** (UC,
testes) aos IDs estáveis.

> **Matriz canónica:** ver [`1-requisitos/11.srs.md`](../1-requisitos/11.srs.md)
> **Apêndice E** (233 linhas, ↔ N ↔ RF ↔ NFR ↔ US ↔ UC ↔ Test).
> Este ficheiro mantém: (a) regras de rastreabilidade (§4),
> (b) métricas planeadas para Etapa 4 (§5).

---

## 2. Legenda de colunas

| Coluna | Significado |
|--------|-------------|
| `N-id` | Necessidade canónica (`05c`) |
| `RF` | Requisito funcional (`06`) |
| `NFR` | Requisito não-funcional (`07`) |
| `US` | User story (`08`) |
| `UC` | Caso de uso (`09`) |
| `Test` | ID de teste (`22`/`23`) — Etapa 4 |

---

## 3. Ponteiros por artefacto

| Artefacto | Índice / matriz |
|-----------|-----------------|
| Necessidades | `05c` (296 IDs) |
| RF ↔ N | `06` Apêndice B |
| NFR ↔ N | `07` Apêndice A |
| US ↔ RF | `08` Apêndice A |
| UC ↔ US/RF | `09` Apêndice A |
| **Matriz consolidada** | **`11` Apêndice E** |
| UC ↔ diagrama | `10` §5.1 |

> **31 UC:** [`09.casos-de-uso.md`](../1-requisitos/09.casos-de-uso.md) — verificação:
> `grep -oE 'UC-[A-Z]{3}-[0-9]{2}' 1-requisitos/09.casos-de-uso.md | sort -u | wc -l`
> → 31 (inclui `UC-OPC-06` boleias, onda 13; `UC-OPC-07`, `UC-TRN-01/02`, sub-onda 2).

> **Baseline de design vs implementação (Etapa 3):** o código em `src/` pode
> divergir do baseline [`14.modelo-de-dados.md`](../2-arquitetura-design/14.modelo-de-dados.md) v4 e
> [`15.api.md`](../2-arquitetura-design/15.api.md) v2 — fonte operacional da demo: `src/*` +
> `19.modulos/`; gaps documentados em §6.

---

## 4. Regras de manutenção

1. **Um RF** pode ligar a vários `N-id` (agrupamento §2.2 do `06`).
2. **Não renumerar** RF/NFR após fecho; novos comportamentos = novo ID.
3. Cada linha de teste na Etapa 4 deve referenciar ≥1 `RF` ou `NFR`.
4. OOS (`05c §6`) **não** entram nesta matriz.

---

## 5. Métricas alvo (Etapa 4)

| Métrica | Alvo indicativo |
|---------|-----------------|
| RFs MVP com ≥1 teste | ≥80 % dos RF MVP |
| NFR críticos (segurança, RGPD) | 100 % com verificação |
| SRS § vs matriz | Sem RF órfão na demo |

Valores finais definidos em `17.estrategia-testes.md` / `22.plano-testes.md`.

---

## 6. Matriz MVP — amostra implementação (Etapa 3, Onda 26)

> Subconjunto verificado em código + testes. Matriz completa: `11.srs.md` Apêndice E.

| RF | UC | API | UI | Teste |
|----|-----|-----|-----|-------|
| RF-PAG-03 | UC-PAG-02 | `POST /pagamentos/:id/validar` | UI-PAG-04 | MCFC-T-E2E-PAG-03 |
| RF-OPC-01 | UC-OPC-01 | `PUT /campo/eventos/:id/presencas` | UI-OPC-04 | MCFC-T-E2E-OPC-01 |
| RF-FIN-14 | UC-FIN-06 | `GET /financeiro/relatorios/ag` | `/financas/relatorios/ag` | DEMO-01d |
| RF-AUD-08 | UC-AUD-01 | `GET /admin/backups/estado` | UI-AUD-04 | MCFC-T-INT-AUD-02 |
| RF-AUD-05 | UC-AUD-01 | `GET /admin/auditoria/exportar` | UI-AUD-03 | MCFC-T-E2E-AUD-01 |
| RF-RGP-01 | UC-RGP-01 | `POST /privacidade/pedido` | UI-RGP-01 | MCFC-T-E2E-RGP-01 |
| RF-EXT-02 | UC-EXT-02 | `GET /federativo/exportacoes/portal` | UI-FED-02 | MCFC-T-E2E-FED-01 |
| RF-COM-01 | — | deferred | UI-COM-01 | inspeção wireframe |
| RF-BAR-01 | UC-BAR-01 | `POST /bar/sessoes` | UI-BAR-01 | MCFC-T-E2E-BAR-01 |
| RF-TRN-01 | UC-TRN-01 | `POST /tatica/exercicios` | UI-TRN-03 | MCFC-T-E2E-TRN-02 |
| RF-PAG-49 | UC-PAG-04 | `GET /pagamentos/quotas-escalao` | UI-PAG-05 `/pagamentos/quotas-escalao` | manual demo |
| RF-OPC-07 | UC-OPC-06 | `GET/POST /campo/boleias` | UI-OPC-08 `/campo/eventos/:id/boleias` | manual demo |
| RF-PES-05 | UC-RGP-02 | `PUT /pessoas/:id/supervisao` | UI-RGP-03 `/privacidade/supervisao` | manual demo |
| RF-EXT-04 | UC-EXT-03 | `POST /campo/eventos/:id/ficha-jogo` | botão em UI-OPC-02 | MCFC-T-INT-FED-02 |

Legenda: implementado; testes INT/E2E quando indicados; resto verificado no roteiro `21.demo.md`.
