# Etapa 3 — Registo de Prompts

> Implementação MCFC — LI4 2025/2026

---

## Onda 11 — Frontend Auth (2026-05-27)

**Prompt-pivô.**

> Implementar Onda 11: bootstrap `src/frontend/` (Vite/React), fluxo magic link
> UI-AUT-01/02, modal contexto UI-SHL-03, E2E MCFC-T-E2E-AUT-01, documentação onda.

**Decisões metodológicas.**

1. Portar tokens/layout de `16.ui.md` / PNG `ui/exports/` para `src/frontend/` sem mocks.
2. Contexto no cliente só após confirmação UI-SHL-03 (backend devolve temporada por defeito).
3. Playwright com `webServer` frontend + backend (`MAGIC_LINK_DEV_EXPOSE=true`).

**Estado:** Onda 11 **fechada**.

**Próximo:** Onda 12 — PAG backend ou shell SHL.
