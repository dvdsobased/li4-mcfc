# Módulo FED — Federativo (Onda 24)

**ADR:** `2-arquitetura-design/13.adrs/13.007.gate-federativo.md`  
**Backend:** `src/backend/src/federativo/`  
**Dependência:** consentimentos RGPD (`tratamento_dados_federativo`) da Onda 23.

## Endpoints

| Método | Rota | Capability |
|--------|------|------------|
| POST | `/federativo/inscricoes` | `federativo.inscricao.criar` |
| GET | `/federativo/inscricoes` | `federativo.inscricao.ler` |
| PATCH | `/federativo/inscricoes/:id` | `federativo.inscricao.editar` |
| POST | `/federativo/exportacoes/portal-af-porto` | `federativo.exportacao.gerar` |
| POST | `/campo/eventos/:id/ficha-jogo` | `federativo.exportacao.gerar` |

## Gate OPC

`GateFederativoService` integrado em `CampoService.putConvocatoria` — modo default `consultivo`; `BLOQUEIO_CONDICIONAL` → HTTP 409 `FED_GATE_BLOCKED`.

## Testes

- `MCFC-T-INT-FED-01` — export CSV
- `MCFC-T-INT-FED-02` — inscrições
- `MCFC-T-E2E-FED-01` — UI inscrições + export
