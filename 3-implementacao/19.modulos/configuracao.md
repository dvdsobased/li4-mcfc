# Módulo Configuração (Ondas 19)

> `ConfiguracaoModule` · RF-ORG-01, RF-AUD-09, RF-BAR-14 · ADR `13.002`

## Backend

| Componente | Caminho |
|------------|---------|
| Módulo | `src/backend/src/configuracao/` |
| Migração | `prisma/migrations/20260527230000_onda19_21_cfg_trn_slice/` |

### Endpoints

| Método | Rota | Capability |
|--------|------|------------|
| GET/PATCH | `/config/instancia` | `config.instancia.ler` / `gerir` |
| GET/PATCH | `/config/bar` | `config.bar.ler` / `gerir` |
| GET/PATCH | `/config/funcionalidades-opcionais` | `config.flag.ler` / `gerir` |
| GET/PATCH | `/config/funcionalidades-opcionais/bar` | `config.bar.gerir` (só BarModule) |
| GET | `/config/catalogos/tatica` | `config.catalogo.ler` |
| GET | `/config/demo/bar-stock` | gated por `bar.stock_aproximado` → 503 |

`FeatureFlagService` com cache in-memory; evento `config.flag.alterar` na auditoria.

## Frontend

| UI | Rota |
|----|------|
| UI-CFG-01 | `/admin/instancia` |
| UI-CFG-02 | `/admin/funcionalidades` |
| UI-CFG-03 | `/admin/bar/config` |
| UI-CFG-04 | `/admin/catalogos/tatica` |
