# Módulo transversal — Shell (SHL)

> Etapa 3 · Onda 14 · v1.0 · 2026-05-27

## Âmbito

Navegação e layout partilhados. Não é módulo NestJS autónomo — endpoint em `AuthModule`.

## API

| Método | Rota | Capability | Descrição |
|--------|------|------------|-----------|
| GET | `/auth/sessao/menu` | `auth.sessao.ler` | Grupos de navegação filtrados por capabilities efectivas |

## Frontend

| ID | Componente / rota |
|----|-------------------|
| UI-SHL-01 | `AdminDesktop` + `ShellLayout` |
| UI-SHL-02 | `OperationMobile` (treinador / campo-only) |
| UI-SHL-03 | `ContextSelectorModal` |
| UI-SHL-04 | `MobileNavDrawer` |
| UI-SHL-05 | `/erro/acesso` |
| UI-SHL-06 | `/erro/funcionalidade` |
| UI-SHL-07 | `/erro/indisponivel` |

## Testes

- `MCFC-T-INT-SHL-02` — `src/backend/test/shell.integration.spec.ts`
- `MCFC-T-E2E-SHL-01` — `src/frontend/e2e/shell.spec.ts`

## Ficheiros-chave

- `src/backend/src/auth/nav-mestre.ts`
- `src/frontend/src/lib/nav-mestre.ts`
- `src/frontend/src/layouts/ShellLayout.tsx`
