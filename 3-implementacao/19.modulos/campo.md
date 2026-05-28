# Módulo Campo (OPC) — Etapa 3

> **Ondas:** 13 (presenças), **17** (convocatória e ciclo de época)  
> **Código:** `src/backend/src/campo/`, `src/frontend/src/routes/campo/`

## Capabilities (seed demo)

| Capability | Papel típico |
|------------|----------------|
| `campo.evento.listar` / `ler` | Treinador |
| `campo.presenca.registar` | Treinador |
| `campo.convocatoria.ler` / `editar` | Treinador |
| `campo.convocatoria.confirmar` | Encarregado de Educação |
| `campo.formacao.relatorio` | Diretor Formação |
| `campo.transicao.executar` | Diretor Formação |
| `campo.boleia.ler` / `criar` | EE / Treinador |

## API (Onda 17)

| Método | Path | UC |
|--------|------|-----|
| GET/PUT | `/campo/eventos/:id/convocatoria` | UC-OPC-02 |
| PATCH | `/campo/eventos/:id/confirmacoes` | UC-OPC-03 |
| GET | `/campo/escaloes/:id/relatorio` | UC-OPC-04 |
| POST | `/campo/transicoes` | UC-OPC-05 |
| GET/POST | `/campo/boleias` | UC-OPC-06 |

## Modelo

- `convocatoria` 1:1 `evento_campo` (jogo)
- `item_convocatoria` — atletas convocados + `confirmacao`
- `confirmacao_ee` — registo da acção do EE (auditoria leve)
- `boleia` — coordenação jogo fora (disclaimer NFR-LEG-01)

## UI

| Rota | Ecrã |
|------|------|
| `/campo/eventos` | UI-OPC-01 |
| `/campo/eventos/:id` | UI-OPC-02 |
| `/campo/eventos/:id/convocatoria` | UI-OPC-03 |
| `/campo/eventos/:id/confirmacoes` | UI-OPC-05 (mobile) |
| `/campo/formacao` | UI-OPC-04 (relatório escalão) |
| `/admin/temporadas/transicoes` | stub Onda 17 |

## Testes

- `MCFC-T-INT-OPC-01` — presenças (Onda 13)
- `MCFC-T-INT-OPC-02/03/05` — convocatória, EE, transições
- `MCFC-T-E2E-OPC-01` — presenças
- `MCFC-T-E2E-OPC-02` — publicar + EE confirma

## Utilizadores seed

- `treinador@mcfc.demo` — convocatória
- `encarregado@mcfc.demo` — confirma atleta `a0000001` (João Silva)
- `formacao@mcfc.demo` — relatório / transições (`global: true`)
