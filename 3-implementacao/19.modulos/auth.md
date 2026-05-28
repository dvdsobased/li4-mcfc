# Módulo AUTH — Autenticação e sessão

| Campo | Valor |
|-------|--------|
| Onda | 10–11 |
| Backend | `src/backend/src/auth/` |
| UC | UC-AUT-01, UC-AUT-02 |

## API (MVP)

- `POST /auth/magic-link/solicitar` · `POST /auth/magic-link/verificar`
- `GET /auth/sessao` · `PUT /auth/contexto-activo`
- `GET /auth/sessao/menu`

## UI

- `/entrar`, `/entrar/verificar` — magic link (dev token em `MAGIC_LINK_DEV_EXPOSE`)
- Shell UI-SHL-03 — confirmação de contexto

## Testes

- `MCFC-T-INT-AUT-01/02`, `MCFC-T-INT-SHL-01`, E2E auth em `demo.spec.ts`
