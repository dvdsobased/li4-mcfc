# Módulo Organização e Auditoria (Onda 18)

> Etapa 3 · `OrganizacaoModule` + `AuditoriaModule` · UC-ORG-01/02, UC-AUD-01

## Backend

| Componente | Caminho |
|------------|---------|
| Organização | `src/backend/src/organizacao/` |
| Auditoria | `src/backend/src/auditoria/` |
| Migração | `prisma/migrations/20260527220000_onda18_org_aud_slice/` |

### Endpoints

| Método | Rota | Capability |
|--------|------|------------|
| GET | `/organizacao/papeis` | `org.papel.ler` |
| GET/POST | `/organizacao/atribuicoes` | `org.papel.ler` / `org.papel.atribuir` |
| DELETE | `/organizacao/atribuicoes/:id` | `org.papel.revogar` |
| GET | `/organizacao/visao-global` | `org.visao.global` |
| GET | `/organizacao/operadores-bar` | `org.bar.pool.ler` |
| GET | `/temporadas` | `temporada.listar` |
| POST | `/temporadas/abrir/dry-run` | `temporada.abrir` |
| POST | `/temporadas/abrir` | `temporada.abrir` (requer `simulacao_id`) |
| GET | `/admin/auditoria` | `auditoria.evento.ler` |

### Temporada

Rollover conforme ADR `13.004`: matriz seed em `PoliticaRolloverDominio`; plantéis `COPIAR`; eventos `RESETAR`. **Dry-run obrigatório** antes de `POST /temporadas/abrir`.

### Auditoria

`AuditService.emit` + `AuditInterceptor` global em writes (PAG, FIN, campo, ORG, temporada). Tabela `EventoAuditoria` append-only.

## Frontend

| UI | Rota |
|----|------|
| UI-ORG-01 | `/organizacao/papeis` |
| UI-ORG-02 | `/organizacao/atribuicoes` |
| UI-ORG-03 | `/organizacao/atribuicoes/nova` |
| UI-ORG-04 | `/organizacao/delegacoes` |
| UI-ORG-05 | `/organizacao/visao-global` |
| UI-ORG-06 | `/organizacao/operadores-bar` |
| — | `/admin/temporadas`, `/admin/temporadas/abrir`, `/admin/auditoria` |

## Testes

- `src/backend/test/organizacao.integration.spec.ts`
- `src/frontend/e2e/organizacao.spec.ts`
