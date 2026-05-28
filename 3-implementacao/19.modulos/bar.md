# Módulo Bar (BAR)

> Etapa 3 — Onda 22 · NestJS `BarModule`

## Responsabilidade

Sessões de bar: abertura, despesas, declarações MBWay, numerário pendente (L8) e fecho com cálculo de lucro. Ao fechar, enfileira itens em `ItemConciliacao` (FIN).

## Entidades Prisma

| Modelo | Tabela |
|--------|--------|
| `SessaoBar` | `sessao_bar` |
| `SessaoBarOperador` | `sessao_bar_operador` |
| `DespesaBar` | `despesa_bar` |
| `DeclaracaoMbway` | `declaracao_mbway_bar` |
| `CompromissoMbway` | `compromisso_mbway_bar` |
| `NumerarioPendente` | `numerario_bar` |
| `CategoriaDespesaBar` | `categoria_despesa_bar` |

## Endpoints

| Método | Path | Capability |
|--------|------|------------|
| GET/POST | `/bar/sessoes` | `bar.sessao.ler` / `bar.sessao.abrir` |
| GET | `/bar/sessoes/:id` | `bar.sessao.ler` |
| POST | `/bar/sessoes/:id/despesas` | `bar.despesa.criar` |
| POST | `/bar/sessoes/:id/mbway` | `bar.mbway.declarar` |
| POST | `/bar/sessoes/:id/numerario` | `bar.numerario.declarar` |
| POST | `/bar/sessoes/:id/fechar` | `bar.sessao.fechar` |

## Integração FIN

`FinanceiroIntegracaoService.onSessaoBarFechada` — cria `ItemConciliacao` (`numerario_bar`, `compromisso_mbway_bar`) e lançamento `sessao_bar` (receita pendente) quando há `evento_campo` com temporada.

## Rotas frontend

| Rota | UI |
|------|-----|
| `/bar/sessoes` | UI-BAR-01 |
| `/bar/sessoes/:id` | UI-BAR-02 |
| `/bar/sessoes/:id/fechar` | UI-BAR-03 / UI-BAR-05 |
| `/bar/sessoes/:id/mbway` | UI-BAR-04 |

## Testes

- UNT: `bar-lucro.spec.ts`
- INT: `MCFC-T-INT-BAR-01/02/03`
- E2E: `MCFC-T-E2E-BAR-01`

## Demo

- `operador@mcfc.demo` — veterano, todas as capabilities BAR
- `operador-junior@mcfc.demo` — sem `bar.sessao.fechar`
