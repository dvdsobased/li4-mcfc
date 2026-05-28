# Módulo Tático & Treino (Ondas 20–21)

> `TacticoModule` · UC-OPC-07, UC-TRN-01/02 · ADR `13.008`

## Backend

| Componente | Caminho |
|------------|---------|
| Módulo | `src/backend/src/tactico/` |
| Validador payload | `payload-tatico.ts` |

### Endpoints

| Método | Rota | Capability |
|--------|------|------------|
| GET/POST | `/tatica/esquemas` | `trn.esquema.listar` / `criar` |
| GET/PATCH/DELETE | `/tatica/esquemas/:id` | `ler` / `editar` / `eliminar` |
| GET/POST | `/tatica/exercicios` | `trn.exercicio.*` |
| GET/POST/DELETE | `/campo/eventos/:id/exercicios` | `trn.exercicio_evento.*` |

Payload geométrico em JSONB (`versao_schema: 1`).

## Frontend

| UI | Rota |
|----|------|
| UI-TRN-01 | `/tatica/esquemas` |
| UI-TRN-02 | `/tatica/esquemas/:id/editar` |
| UI-TRN-05 | `/tatica/esquemas/:id` |
| UI-TRN-03 | `/tatica/exercicios` |
| UI-TRN-04 | `/tatica/exercicios/:id/editar` |
| UI-OPC-06 | `/campo/eventos/:id/exercicios` |

Componente partilhado: `src/frontend/src/components/tatica/TacticalCanvas.tsx`.
