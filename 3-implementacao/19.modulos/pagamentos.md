# Módulo Pagamentos (PAG)

> Etapa 3 — Ondas 12 + 15 · NestJS `PagamentosModule`

## Responsabilidade

Gestão de pagamentos MBWay/numerário, comprovativos, entregas PD e área sócio (quotas).

## Entidades Prisma

| Entidade | Onda |
|----------|------|
| `ContextoPagamento`, `ContextoPagamentoPD` | 12 |
| `Pagamento` | 12 |
| `EntregaPD`, `EntregaPDPagamento` | 15 |

## Endpoints

| Método | Path | Capability |
|--------|------|------------|
| GET | `/pagamentos/contextos` | `pag.contexto.listar` |
| GET/POST | `/pagamentos` | `pag.pagamento.listar` / `pag.pagamento.criar` |
| GET | `/pagamentos/:id` | `pag.pagamento.ler` |
| POST | `/pagamentos/:id/comprovativo` | `pag.pagamento.comprovativo` |
| POST | `/pagamentos/:id/validar` | `pag.pagamento.validar` |
| POST | `/pagamentos/:id/rejeitar` | `pag.pagamento.rejeitar` |
| GET/POST | `/pagamentos/entregas` | `pag.entrega.listar` / `pag.entrega.criar` |
| POST | `/pagamentos/entregas/:id/fechar` | `pag.entrega.fechar` |

## Upload comprovativos

Ficheiros guardados em `uploads/comprovativos/` com validação MIME por magic bytes (JPEG, PNG, WebP, PDF). Limite 5 MB.

## Rotas frontend

| Rota | UI |
|------|-----|
| `/pagamentos` | UI-PAG-01 |
| `/pd`, `/pd/registar` | UI-PAG-02/03 |
| `/pagamentos/validar` | UI-PAG-04 |
| `/pagamentos/entregas` | UI-PAG-06 |
| `/socio`, `/socio/movimentos`, `/socio/pagar` | UI-PAG-07 |

## Testes

- INT: `MCFC-T-INT-PAG-01`..`06` (01/05 Onda 12; 02/03/06 Onda 15)
- E2E: `MCFC-T-E2E-PAG-01`..`03`

## UCs cobertos

- UC-PAG-01 — efectuar pagamento
- UC-PAG-02 — validar (Onda 12)
- UC-PAG-03 — entrega numerário PD
