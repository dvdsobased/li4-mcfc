# Módulo RGP — Privacidade / RGPD (Onda 23)

**ADR:** `2-arquitetura-design/13.adrs/13.006.retencao-rgpd.md`  
**Backend:** `src/backend/src/rgpd/`  
**Âmbito:** implementação académica — **não conforme para produção**.

## Endpoints

| Método | Rota | Capability |
|--------|------|------------|
| POST | `/privacidade/pedido` | `rgpd.pedido.criar` |
| GET | `/privacidade/exportacoes/:id` | `rgpd.exportacao.ler` |
| PUT | `/pessoas/:id/supervisao` | `rgpd.supervisao.gerir` |
| GET | `/rgpd/conformidade` | `rgpd.conformidade.consultar` |
| POST | `/privacidade/retencao/executar` | `rgpd.retencao.executar` |

## Testes

- `MCFC-T-INT-RGP-01` — pedido → ZIP
- `MCFC-T-INT-RGP-02` — job retenção
- `MCFC-T-E2E-RGP-01` — UI pedido/exportação

## Migração

`20260527231000_onda23_24_rgp_fed_slice` (partilhada com FED)
