# Módulo — Auditoria & Backups

| Campo | Valor |
|-------|--------|
| **NestJS** | `AuditoriaModule` |
| **Ondas** | 18 (núcleo), 25 (acabamentos) |

---

## Endpoints

| Método | Path | Capability |
|--------|------|------------|
| GET | `/admin/auditoria` | `auditoria.evento.ler` |
| GET | `/admin/auditoria/exportar` | `auditoria.evento.ler` |
| GET | `/auditoria/eventos` | `auditoria.evento.ler` |
| GET | `/admin/backups/estado` | `backup.estado.ler` |
| GET | `/backups/estado` | `backup.estado.ler` |

Query auditoria: `tipo_evento`, `actor_id`, `entidade_alvo`, `desde`, `ate`, `pagina`, `limite`.

Resposta lista: `{ dados, meta, facetas }`.

---

## Frontend

| Rota | UI |
|------|-----|
| `/admin/auditoria` | UI-AUD-03 |
| `/admin/backups` | UI-AUD-04 |

---

## Testes

- `MCFC-T-INT-AUD-01` (Onda 18, org spec)
- `MCFC-T-INT-AUD-02` — `test/auditoria.integration.spec.ts`
- `MCFC-T-E2E-AUD-01` — `e2e/auditoria.spec.ts`

---

## Notas

- `AuditInterceptor` regista writes automaticamente.
- Backups: lê `backups/estado.json`; produção real = sidecar ADR `13.003`.
