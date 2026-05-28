# Módulo Financeiro (FIN)

> Etapa 3 — Onda 16 · NestJS `FinanceiroModule`

## Responsabilidade

Contas correntes, lançamentos financeiros, fila de conciliação (PD + bar), exportação CSV para TOC e lembretes a devedores.

## Entidades Prisma

| Entidade | Notas |
|----------|--------|
| `CategoriaFinanceira`, `CentroCusto`, `EstadoCicloPagamento` | Catálogos seed |
| `ContaCorrente` | 1:1 `Pessoa` |
| `LancamentoFinanceiro` | Origem polimórfica; estados ciclo |
| `ItemConciliacao` | Fila tesoureiro |
| `ExportacaoToc` | Registo de exportações |
| `LembreteDevedor` | Registo académico (sem SMTP) |

## Endpoints

| Método | Path | Capability |
|--------|------|------------|
| GET | `/financeiro/contas-correntes` | `fin.conta.listar` |
| GET | `/financeiro/contas-correntes/:id` | `fin.conta.ler` |
| GET/POST | `/financeiro/lancamentos` | `fin.lancamento.listar` / `fin.lancamento.criar` |
| POST | `/financeiro/lancamentos/:id/validar` | `fin.lancamento.validar` |
| GET | `/financeiro/conciliacao/itens` | `fin.conciliacao.listar` |
| POST | `/financeiro/conciliacao/itens/:id/reconciliar` | `fin.conciliacao.reconciliar` |
| POST | `/financeiro/exportacoes/toc` | `fin.exportacao.toc` |
| POST | `/financeiro/devedores/lembretes` | `fin.lembrete.enviar` |

## Integração PAG

`FinanceiroIntegracaoService` — ao validar pagamento cria lançamento pendente; ao fechar entrega PD enfileira `ItemConciliacao`.

## Exportação TOC

Contrato CSV em `3-implementacao/20.diario-implementacao.md` (D16-0): UTF-8, `;`, só lançamentos `confirmado`.

## Rotas frontend

| Rota | UI |
|------|-----|
| `/financas/contas` | UI-FIN-01 |
| `/financas/contas/:id` | UI-FIN-02 |
| `/financas/lancamentos` | UI-FIN-03 |
| `/financas/lancamentos/:id/validar` | UI-FIN-04 |
| `/financas/conciliacao` | UI-FIN-05 |
| `/financas/conciliacao/:id` | UI-FIN-06 |
| `/financas/exportacoes/toc` | UI-FIN-07 |
| `/financas/devedores/lembretes` | UI-FIN-08 |

## Testes

- UNT: `MCFC-T-UNT-FIN-01` (`financeiro-saldo.spec.ts`)
- INT: `MCFC-T-INT-FIN-01/02/03`
- E2E: `MCFC-T-E2E-FIN-01`

## UCs cobertos

- UC-FIN-01..05 (FIN-06 = Onda 25)
