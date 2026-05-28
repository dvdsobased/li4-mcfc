# CHANGELOG — Etapa 3 (Implementação)

Formato baseado em [Keep a Changelog](https://keepachangelog.com/).  
Entradas por onda; detalhe técnico em `3-implementacao/20.diario-implementacao.md`.

---

## [Onda H2 — Fecho Etapa 3] — 2026-05-27

### Adicionado

- UI mínima **UC-PAG-04** (`/pagamentos/quotas-escalao`), **UC-OPC-06** (boleias), **UC-RGP-02** (`/privacidade/supervisao`), **UC-EXT-03** (PDF no detalhe do evento).
- `scripts/demo.sh`, `Makefile` (`make demo`, `demo-test`, `demo-e2e`).
- Stubs onda **20/21/23** em `3-implementacao/_processo/.ondas/`; módulos `auth.md`, `comunicacoes.md`.
- `GET /pagamentos/quotas-escalao` (UC-PAG-04).
- `3-implementacao/demo/screenshots/.gitkeep`.

### Verificado (2026-05-27, sessão H2)

- Backend: `npm test` — **15** suites, **47** testes OK.
- Frontend: `npm run test:unit` — **4** testes OK.
- `npm run demo:reset` — OK.
- `CI=1 npm run demo:e2e` — **6/6** OK (Playwright com `webServer`).

### Tag

- **`etapa3-fechada`** → `270431abc49ee5d49c6a194afa1e810644eacf11`
- **`etapa1-fechada-v2`** → `4b1607b18d88655dd3dd02b458a7d45a6484ef00` (ver `CHANGELOG-etapa1.md`)
- HEAD actual: `d3113219d16614195aa8acc23be71a28303fd83c` — retag `-f` após commit desta sessão se necessário.

---

## [Onda 26] — 2026-05-27

### Adicionado

- Seed demo expandida — esquema tático, 2 exercícios no treino, sessão bar fechada.
- Scripts **`npm run demo:reset`** (backend), **`npm run demo:e2e`** (frontend).
- **`3-implementacao/21.demo.md`** — roteiro 16 passos.
- **`MCFC-T-E2E-DEMO-01`** particionado (`e2e/demo.spec.ts`).
- Matriz MVP amostra em **`docs/0-enquadramento/rastreabilidade.md`** §6.
- **`2-arquitetura-design/_processo/.ondas/26.plano.md`**.

---

## [Onda 25] — 2026-05-27

### Adicionado

- Auditoria — paginação, facetas, **`GET /admin/auditoria/exportar`**.
- **`GET /admin/backups/estado`** + manifesto `src/backend/backups/estado.json` (ADR `13.003`).
- **`GET /financeiro/relatorios/ag`** (UC-FIN-06); capabilities `backup.estado.ler`, `fin.relatorio.ag.gerar`.
- Frontend: UI-AUD-03 refinada, **UI-AUD-04** `/admin/backups`, relatório AG `/financas/relatorios/ag`, **UI-COM-01/02** read-only.
- **`MCFC-T-INT-AUD-02`**, **`MCFC-T-E2E-AUD-01`**.
- **`2-arquitetura-design/_processo/.ondas/25.plano.md`**, **`3-implementacao/19.modulos/auditoria.md`**.

### Alterado

- Teste TRN anexar exercício — limpa junction antes de assert (isolamento seed).

---

## [Onda 24] — 2026-05-27

### Adicionado

- **`FederativoModule`** — inscrições FPF stub, export CSV AF Porto, ficha jogo **pdfkit**; `GateFederativoService` em convocatória OPC.
- Frontend `/federativo/inscricoes` (UI-FED-01), `/federativo/exportacoes/portal` (UI-FED-02).
- **`MCFC-T-INT-FED-01/02`**, **`MCFC-T-E2E-FED-01`**.
- **`3-implementacao/19.modulos/fed.md`**.

### Alterado

- `CampoModule` importa gate federativo; seed inscrições `REGULARIZADA` + `IRREGULAR`.

---

## [Onda 23] — 2026-05-27

### Adicionado

- Migração **`20260527231000_onda23_24_rgp_fed_slice`** — `PoliticaRetencao`, `SolicitacaoRgpd`, `ExportacaoRgpd`, `ConsentimentoRgpd`, `ContaSupervisionada`, entidades FED.
- **`RgpdModule`** — pedido titular, exportação ZIP académica, supervisão menor, conformidade, job retenção (`POST /privacidade/retencao/executar`).
- Dependências `adm-zip`, `pdfkit`.
- Frontend `/privacidade/pedido` (UI-RGP-01), `/privacidade/exportacoes/:id` (UI-RGP-02).
- **`MCFC-T-INT-RGP-01/02`**, **`MCFC-T-E2E-RGP-01`**.
- **`3-implementacao/19.modulos/rgp.md`**, README académico em `src/backend/src/rgpd/README.md`.

---

## [Ondas 19–21] — 2026-05-27 (CFG + TRN)

### Adicionado

- Migração **`20260527230000_onda19_21_cfg_trn_slice`** — `ConfiguracaoInstancia`, `FuncionalidadeOpcional`, `ConfiguracaoBar`, catálogos táticos, `EsquemaTatico`, `Exercicio`, `ExercicioEvento`.
- **`ConfiguracaoModule`** — `/config/*`, `FeatureFlagService`, guard 503 em `/config/demo/bar-stock`.
- **`TacticoModule`** — `/tatica/esquemas`, `/tatica/exercicios`, `/campo/eventos/:id/exercicios`.
- Frontend UI-CFG-01..04, UI-TRN-01..05, UI-OPC-06; `TacticalCanvas` SVG partilhado.
- Testes **`MCFC-T-INT-CFG-01`**, **`MCFC-T-E2E-CFG-01`**, **`MCFC-T-INT-TRN-01/02`**, **`MCFC-T-UNT-TRN-01`**, **`MCFC-T-E2E-TRN-01/02`**.
- **`2-arquitetura-design/_processo/.ondas/19.plano.md`**, **`3-implementacao/19.modulos/configuracao.md`**, **`tactico.md`**.

### Alterado

- Seed — capabilities `config.*` / `trn.*`; catálogos ADR `13.008` D3.
- Nav mestre FE — grupos Campo (tática) e Admin (config).

---

## [Onda 22] — 2026-05-27

### Adicionado

- Migração **`20260527230000_onda22_bar_slice`** — `SessaoBar`, `DespesaBar`, `DeclaracaoMbway`, `NumerarioPendente`, catálogo despesas bar.
- **`BarModule`** — `/bar/sessoes` (+ despesas, mbway, numerário, fechar); `FinanceiroIntegracaoService.onSessaoBarFechada`.
- Capabilities `bar.*`; papéis `operador_bar` / `operador_bar_junior`; seed `operador@mcfc.demo`.
- Frontend `/bar/sessoes` (UI-BAR-01..05).
- **`MCFC-T-INT-BAR-01/02/03`**, **`MCFC-T-E2E-BAR-01`**, UNT `bar-lucro.spec.ts`.
- **`2-arquitetura-design/_processo/.ondas/22.plano.md`**, **`3-implementacao/19.modulos/bar.md`**.

### Alterado

- Nav mestre BE/FE — grupo Bar.

---

## [Onda 18] — 2026-05-27

### Adicionado

- Migração **`20260527220000_onda18_org_aud_slice`** — `AreaResponsabilidade`, `Delegacao`, `EventoAuditoria`, `OperadorBar`, `PoliticaRolloverDominio`, `AberturaTemporadaSimulacao`; `area_id` em `AtribuicaoPapel`.
- **`OrganizacaoModule`** — `/organizacao/*`, `/temporadas/*`; rollover com **dry-run** obrigatório (`13.004`).
- **`AuditoriaModule`** — `AuditService`, `AuditInterceptor`, `GET /admin/auditoria`.
- Capabilities `org.*`, `temporada.*`, `auditoria.evento.ler`; presidente com ORG; `PolicyService` + delegações activas.
- Frontend: `/organizacao/*`, `/admin/temporadas`, `/admin/temporadas/abrir`, `/admin/auditoria`.
- **`MCFC-T-INT-ORG-01/02`**, **`MCFC-T-INT-AUD-01`**, **`MCFC-T-E2E-ORG-01`**.
- **`2-arquitetura-design/_processo/.ondas/18.plano.md`**, **`3-implementacao/19.modulos/organizacao.md`**.

### Alterado

- Nav mestre BE/FE — grupos Organização e Administração.
- Seed `upsertPapel` sincroniza permissões removidas.

---

## [Onda 16] — 2026-05-27

### Adicionado

- Migração **`20260527200000_onda16_fin_slice`** — FIN (`ContaCorrente`, `LancamentoFinanceiro`, `ItemConciliacao`, `ExportacaoToc`, `LembreteDevedor` + catálogos).
- **`FinanceiroModule`** — endpoints `/financeiro/*`; exportação CSV TOC (`uploads/exports/toc/`).
- Integração PAG — lançamento ao validar; item conciliação ao fechar entrega PD.
- Capabilities `fin.*`; seed FIN (conta sócio, fila conciliação, lançamentos demo).
- Rotas frontend **`/financas/*`** (UI-FIN-01..08).
- **`MCFC-T-INT-FIN-01/02/03`**, **`MCFC-T-UNT-FIN-01`**, **`MCFC-T-E2E-FIN-01`**.
- **`2-arquitetura-design/_processo/.ondas/16.plano.md`**, **`3-implementacao/19.modulos/financeiro.md`**.
- **`20.diario`** — D16-0 contrato CSV TOC (pré-código).

### Alterado

- `PagamentosModule` importa `FinanceiroModule`; nav mestre BE/FE — grupo Finanças.

---

## [Onda 17] — 2026-05-27

### Adicionado

- Migração **`20260527210000_onda17_opc_convocatoria`** — `Convocatoria`, `ItemConvocatoria`, `ConfirmacaoEE`, `Boleia`.
- **`CampoModule`** — `GET/PUT /campo/eventos/:id/convocatoria`, `PATCH …/confirmacoes`, `GET /campo/escaloes/:id/relatorio`, `POST /campo/transicoes`, `GET/POST /campo/boleias`.
- Papéis seed: **`encarregado_educacao`**, **`diretor_formacao`**; escalão Sub-17 para transições demo.
- Frontend: `/campo/eventos/:id`, convocatória, confirmações (mobile), `/campo/formacao`, stub `/admin/temporadas/transicoes`.
- **`MCFC-T-INT-OPC-02/03/05`**, **`MCFC-T-E2E-OPC-02`**.
- **`2-arquitetura-design/_processo/.ondas/17.plano.md`**, **`3-implementacao/19.modulos/campo.md`**.

### Alterado

- `2-arquitetura-design/_processo/.onda-atual.md` — próximo Onda 18.

---

## [Onda 15] — 2026-05-27

### Adicionado

- Migração **`20260527180000_onda15_pag_fecho`** — `EntregaPD`, `EntregaPDPagamento`, enum `EstadoEntregaPD`.
- Endpoints PAG fecho: **`POST /pagamentos`**, **`POST /pagamentos/:id/comprovativo`** (multipart + magic bytes), **`GET/POST /pagamentos/entregas`**, **`POST /pagamentos/entregas/:id/fechar`**.
- Upload comprovativos em `uploads/comprovativos/`; static `/uploads/` no Nest.
- Capabilities `pag.pagamento.comprovativo`, `pag.entrega.listar|criar|fechar`; papel **`socio`** + `socio@mcfc.demo`.
- Rotas frontend: **`/pd`**, **`/pd/registar`**, **`/pagamentos`**, **`/pagamentos/entregas`**, **`/socio/*`** (UI-PAG-01/02/03/06/07).
- **`MCFC-T-INT-PAG-02/03/06`**, **`MCFC-T-E2E-PAG-01/02`**.
- **`2-arquitetura-design/_processo/.ondas/15.plano.md`**, **`3-implementacao/19.modulos/pagamentos.md`**.

### Alterado

- `PagamentosService` — criar pagamento, filtro sócio, entregas PD.
- Nav mestre BE/FE — rotas PD, entregas, sócio.
- **`2-arquitetura-design/_processo/.onda-atual.md`**, **`20.diario-implementacao.md`**, **`CLAUDE.md`** §4.

---

## [Onda 14] — 2026-05-27

### Adicionado

- **`GET /auth/sessao/menu`** — navegação filtrada por capabilities (`nav-mestre.ts`).
- Shell frontend: `AdminDesktop`, `OperationMobile`, `ShellLayout`, `Sidebar`, `Topbar`, `MobileNavDrawer`.
- Rotas erro **`/erro/acesso`**, **`/erro/funcionalidade`**, **`/erro/indisponivel`** (UI-SHL-05..07).
- Refactor `App.tsx`: rotas protegidas com `<Outlet/>`; presenças fora do shell (modo Jogo).
- **`MCFC-T-INT-SHL-02`**, **`MCFC-T-E2E-SHL-01`**.
- **`2-arquitetura-design/_processo/.ondas/14.plano.md`**, **`3-implementacao/19.modulos/shell.md`**.

### Alterado

- Páginas PAG/OPC passam a usar `PageHeader` dentro do shell.
- E2E partilham helper de fecho do modal UI-SHL-03.
- **`2-arquitetura-design/_processo/.onda-atual.md`**, **`20.diario-implementacao.md`**, **`CLAUDE.md`** §4.

---

## [Onda 13] — 2026-05-27

### Adicionado

- Migração **`20260527160000_onda13_opc_slice`** — Modalidade, Escalão, Plantel, Atleta, EventoCampo, Presença.
- **`CampoModule`** — listar eventos, ler evento, GET/PUT presenças (envelope + capabilities + scope escalão).
- Seed OPC: escalão Sub-15, 8 atletas, 2 eventos, capabilities treinador com `escalao_id`.
- **`/campo/eventos`** (UI-OPC-01), **`/campo/eventos/:id/presencas`** (UI-OPC-04) + layout Jogo.
- **`MCFC-T-INT-OPC-01`**, **`MCFC-T-E2E-OPC-01`**.
- **`2-arquitetura-design/_processo/.ondas/13.plano.md`**.

### Alterado

- **`2-arquitetura-design/_processo/.onda-atual.md`**, **`18.setup.md`** §10 OPC, **`20.diario-implementacao.md`**, **`CLAUDE.md`** §4.

---

## [Onda 12] — 2026-05-27

### Adicionado

- Migração **`20260527140000_onda12_pag_slice`** — `ContextoPagamento`, `ContextoPagamentoPD`, `Pagamento`.
- **`PagamentosModule`** — contextos, listar, validar, rejeitar (envelope + capabilities).
- Seed PAG: contexto `quotas-socios`, 2 pagamentos pendentes, capabilities nos papéis demo.
- **`/pagamentos/validar`** (UI-PAG-04) + `features/pagamentos/api.ts`.
- **`MCFC-T-INT-PAG-01`**, **`MCFC-T-INT-PAG-05`**, **`MCFC-T-E2E-PAG-03`**.
- **`2-arquitetura-design/_processo/.ondas/12.plano.md`**.

### Alterado

- **`2-arquitetura-design/_processo/.onda-atual.md`**, **`18.setup.md`**, **`20.diario-implementacao.md`**, **`CLAUDE.md`** §4.

---

## [Onda 11] — 2026-05-27

### Adicionado

- **`src/frontend/`** — React 19 + Vite 8 + Tailwind 4 + Playwright E2E.
- Rotas: `/entrar`, `/entrar/verificar`, `/inicio` (placeholder).
- **`MCFC-T-E2E-AUT-01`** — fluxo magic link + contexto (presidente@mcfc.demo).
- **`MCFC-T-E2E-AUT-02`** — verificação de email (demonstração).
- Testes unitários: `src/lib/mcfc-contexto.test.ts` (serialização `X-MCFC-Contexto`).
- **`3-implementacao/20.diario-implementacao.md`** — secção Onda 11.

### Alterado

- **`2-arquitetura-design/_processo/.onda-atual.md`** — Onda 11 fechada; próximo: PAG ou shell.
- **`3-implementacao/18.setup.md`** — secção frontend (Onda 11).

### Fora de âmbito (confirmado)

- Shell completo `UI-SHL-01` (Onda 12+).

---

## [Onda 11] — 2026-05-27

### Adicionado

- **`src/frontend/`** — Vite 8, React 19, Tailwind 4, React Router 7.
- Fluxo **UI-AUT-01** → **UI-AUT-02** → **UI-SHL-03** → `/inicio` contra API real.
- Cliente API com envelope, `Authorization` e `X-MCFC-Contexto`.
- E2E Playwright: `MCFC-T-E2E-AUT-01` (`npm run test:e2e` em `src/frontend/`).
- Teste unitário serialização contexto; `2-arquitetura-design/_processo/.ondas/11.plano.md`.

### Alterado

- **`2-arquitetura-design/_processo/.onda-atual.md`** — Onda 11 fechada; próximo: PAG ou shell.
- **`3-implementacao/18.setup.md`** — secção frontend.
- **`3-implementacao/20.diario-implementacao.md`** — secção Onda 11.

---

## [Onda 10] — 2026-05-27

### Adicionado

- **`src/backend/`** — NestJS 11, Prisma 6, módulo **Auth** (4 rotas OpenAPI), `PolicyService` MVP, guards JWT + capability, filtro envelope de erros.
- Migração `20260527120000_onda10_auth_slice` — modelos L1 + `DesafioAutenticacao`.
- Seed demo: `presidente@mcfc.demo`, `treinador@mcfc.demo`, `pd@mcfc.demo`; temporada `2025/2026` activa.
- Testes integração: `MCFC-T-INT-AUT-01`, `MCFC-T-INT-AUT-02`, `MCFC-T-INT-SHL-01` (`npm test` em `src/backend/`).
- **`3-implementacao/18.setup.md`** v1.0, **`3-implementacao/20.diario-implementacao.md`** v1.

### Alterado

- **`docker-compose.yml`** — `POSTGRES_PORT` configurável (default 5432).
- **`2-arquitetura-design/_processo/.onda-atual.md`** — Onda 10 fechada; próximo: frontend Auth ou PAG.

### Fora de âmbito (confirmado)

- `src/frontend/`, PNG `2-arquitetura-design/ui/exports/`, ADRs `13.006`/`13.007`.
