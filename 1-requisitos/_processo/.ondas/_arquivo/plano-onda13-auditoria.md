# Auditoria de fecho da Etapa 1 + Housekeeping

## Contexto

A Etapa 1 (engenharia de requisitos do MCFC, LI4 2025/26) está virtualmente
completa: 23 artefactos `00`–`13` produzidos, 12 diagramas UML, SRS IEEE 29148.
A **onda 13 corretiva pós-MVP** (2026-05-26) reabriu `05c`, `06`, `07`, `11`
para reverter boleias para MVP e reconciliar contagens; está **executada mas
aguarda validação** do utilizador. O working tree está sujo (10 ficheiros
modificados, 12 untracked) e nenhuma das alterações da onda 13 foi
commitada. Antes de declarar a Etapa 1 fechada e arrancar a Etapa 2
(`12.arquitetura.md`), é preciso (a) corrigir um conjunto de inconsistências
internas identificadas pela auditoria cruzada e (b) executar uma sequência
ordenada de commits que separe artefactos canónicos de peças de governance.

## Sumário dos achados

A onda 13 atingiu o seu objetivo nuclear (reverter 4 canónicas de boleias
para MVP e reconciliar contagens `188+10` RFs / `34` NFRs / `237+11`
canónicas), mas deixou **rasto narrativo desatualizado** em 3 artefactos e
**uma contradição interna nova no SRS**. Há também itens não cobertos pelo
plano original da onda que entraram nos diffs (scope creep silencioso a
verificar). A inventariação é correta; o que falha é coerência redacional
pós-edição cirúrgica e auditoria narrativa.

Housekeeping: `frontend/images/` está mal-localizado (são assets do emblema,
não código), e o repositório nunca commitou `07`, `08`, planos das ondas
10/11, governance (`0-enquadramento/metodologia-governa.md`, `ROADMAP-08-11.md`, `.cursor/`)
nem alguns raws de prompts. Não há `.gitignore`.

---

## Parte 1 — Inconsistências a corrigir (cirúrgicas)

Ordenadas por risco de defesa académica. Todas são edições de uma frase ou
duas, sem reabrir decisões.

### P1 — `11.srs.md §7.2` contradiz `§7.4`/`§9 Apêndice E`

`1-requisitos/11.srs.md:1133` diz "**Três sequências** cobrem os UCs
nucleares (UC-PAG-01, UC-BAR-02, UC-OPC-01). Os restantes **24 UCs**…".
Mas `§7.4` (linha 1376) e `10.uml.md` v2 dizem **6 sequências** (UC-PAG-01,
UC-PAG-02, UC-BAR-02, UC-OPC-01, UC-RGP-01, UC-FIN-03) e **21 UCs**
sem sequência.

**Correção**: substituir "Três sequências … 24 UCs" por "Seis sequências
… 21 UCs", listando as 6 IDs e remetendo para `10 §3`. Coerente com o
commit `df3f0ec` (que já alinhou §7.4 e o Apêndice E).

### P2 — `11.srs.md §8.2 R1–R8` pré-empta `L1` (ADR Etapa 2)

`1-requisitos/11.srs.md:265` define **R4 = "RBAC (`ADMIN` + papéis
funcionais)"** como requisito fixo do SRS, mas `05c §7` e `06 §1.5` adiam
o **modelo de permissões para a ADR L1** da Etapa 2. O SRS está a fixar
prematuramente uma decisão que a Etapa 2 tem de poder rever entre RBAC,
ABAC ou híbrido.

**Correção**: reescrever R4 como neutro ("Modelo de permissões consolidado
no `RF-ORG-*` e refinado por ADR L1 (Etapa 2)"). Mesma correção em
`§9 Apêndice C` (linha ~1448). Alternativa: distinguir prefixos `RSW-`
(SRS-wide) de `RPP-` (project-level) para evitar colisão semântica com
`R1–R8` de `06 §1.5`, que têm definições diferentes.

### P3 — `06.requisitos-funcionais.md` cabeçalho/narrativa desatualizada

Front-matter diz `v13 (2026-05-26) — onda 13`, mas o corpo continua a
declarar "v12 entrega … 198 RFs" e "Fechado v12" (linhas 18, 380–381,
1337–1338). Coexiste com a Contagem v13 (linhas 1377–1392) que diz `188+10`.

**Correção**: atualizar §1 introdutório e mapa §3 (linhas 380–381 e
1337–1338) para refletir v13 (`188 MVP + 10 Pós-MVP = 198`). Manter as
notas de fecho v12 como histórico se relevante, mas sinalizar explicitamente
"redação v12 — substituída pela §6 onda 13" no parágrafo.

### P4 — `07.requisitos-nao-funcionais.md` cabeçalho/narrativa desatualizada

Mesmo padrão: front-matter `v2`, corpo (linhas 17, 19, 330) ainda diz
"versão **v1** entrega 34 NFR" e "Sub-etapa **fechada** (congelada
2026-05-25)". 

**Correção**: atualizar §0 e §Apêndice B para refletir v2 (NFR-PRI-02 e
NFR-LEG-01 promovidos a MVP; total continua 34 NFR todos MVP).

### P5 — `05c §5` clarificar `L7-residual`

`05c §5` declara L7 como **residual** (ADR Etapa 2: bloqueio vs consultivo),
mas `§3.10` tagga `N-S14-06` / `N-S14-08` com `[Resolve L7]`. Tensão entre
"adiada" e "parcialmente resolvida".

**Correção**: renomear para `L7-residual (decisão arquitetural: gate de
bloqueio)` e clarificar que o comportamento base (alerta + marcação) está
definido, ficando para ADR só a escolha entre bloqueio condicional e
consultivo puro.

### P6 — Reconciliação numérica `05c §3 ↔ 06 §3` (nota de pé)

Auditoria identificou divergências por área: `06 §3.10 = 28` vs `05c §3.10 = 22`;
`06 §3.6 = 46` vs `05c §3.6 = 47`. Total agregado: 250 vs 252.

**Correção**: adicionar **uma nota de pé** em `06 §3` mapa explicando que
diferenças por área refletem absorções/desdobramentos (ex.: N-S06-14 ↔
N-S06-15) e que a contagem canónica autoritativa para fecho é a do
`13.inventario.md`. Não reabrir a numeração.

### Pontos não tratados nesta onda (declarados, fechar com remissão)

Estes ficam **documentados no fecho** mas não são corrigidos agora:

- `07 §5.2` — 6 canónicas com tag `→ 07` ausentes do Apêndice B de `06` v13.
- `08` — gaps deliberados em RF-OPC-20/21 (analítica tática), RGPD admin,
  RF-AUD-*, S04 Vogal sem story dedicada. Boleias MVP sem story.
- `10 §8.1` — 21 UCs sem sequência dedicada (declarado explicitamente).

Todos têm já flag explícita no próprio artefacto; remetem para Etapa 2/3.

---

## Parte 2 — Questões em aberto para o utilizador

A onda 13 está dada como executada, mas há **5 pontos que requerem
validação direta** antes do fecho definitivo:

1. **R7/R8 em `06 §1.5`** — Adicionados pela onda 13 mas **não constavam
   do `13.plano.md` original**. R7 = não-interferência MBWay; R8 = não
   armazenamento de vídeo de menores. Coerentes com NFR-PRI-02/LEG-01
   promovidos a MVP, mas tecnicamente são scope creep dentro da onda.
   → Confirmar como intencional ou recuar.

2. **`08.user-stories.md` v1 — coluna `Prio`** — Plano da onda 13 lista
   `08` em "ficheiros a atualizar (Prio herdada)", mas o ficheiro não está
   nos modificados nem nos untracked com delta da onda 13. **Verificar se a
   coluna `Prio` das US relacionadas com boleias (RF-OPC-24) foi mesmo
   atualizada de Pós-MVP → MVP, ou se ficou por reconciliar.**

3. **`09.casos-de-uso.md`** — Diff identificou referência a `RF-OPC-24`,
   mas **não há UC novo para boleias** apesar de serem MVP. Decisão
   consciente (boleias = derivação tabular de presenças, não UC autónomo)
   ou lacuna real?

4. **Metadados `antecede/segue` em `05c`, `05b.09`, `05b.10`** — A onda 13
   corrigiu metadados que estavam invertidos. Confirmar se a correção é
   intencional ou efeito colateral indesejado.

5. **`11.srs.md §10.3`** — "Diagramas PlantUML embebidos: 5". Coerente com
   embebimento físico do SRS, mas dissonante com `10` v2 (12 diagramas).
   Clarificar no SRS que **5 é o subset embebido** e **12 é o catálogo
   completo** em `10`.

---

## Parte 3 — Housekeeping

### 3.1 `.gitignore` (criar)

Não existe `.gitignore` no repo. Criar com pelo menos:
```
.antigravitycli/
node_modules/
dist/
build/
.env
.env.local
*.log
.DS_Store
```

Permite commitar a deleção de `.antigravitycli/c7b6804c-….json` sem
fricção futura.

### 3.2 Reclassificar `frontend/images/` (decisão do utilizador)

`frontend/` contém **apenas 4 PNGs do emblema MCFC** (~14 MB total — o
maior 7,5 MB). Não é scaffold de código. `CLAUDE.md §4.1` diz "Sem código
nesta etapa"; `§2.2` diz que frontend é React+TS, não asset storage.

**Recomendação**: mover para `assets/emblema/` (assets do projeto em
geral) ou `relatorio/images/emblema/` (uso final no relatório Typst).
**Não commitar em `frontend/`** porque cria um path semântico errado para
o futuro scaffold React. Considerar Git LFS para o PNG de 7,5 MB se
manter os 4 — ou descartar o "tecido" (provavelmente é o de impressão
externa, não para o relatório).

### 3.3 Sequência de commits (após correções P1–P6 e validação Q1–Q5)

**Commit 1 — onda 13 (artefactos canónicos)**
- `M CLAUDE.md`, `M docs/CHANGELOG-etapa1.md`, `M 1-requisitos/_processo/.onda-atual.md`
- `M 1-requisitos/05c.sintese-de-necessidades.md` (v3)
- `M 1-requisitos/06.requisitos-funcionais.md` (v13 + correções P3, P5, P6)
- `?? 1-requisitos/07.requisitos-nao-funcionais.md` (v2, primeira entrada
  em git, correção P4)
- `?? 1-requisitos/08.user-stories.md` (v1, primeira entrada em git, após
  validação Q2)
- `M 1-requisitos/09.casos-de-uso.md` (v1.1)
- `M 1-requisitos/11.srs.md` (v1.1 + correções P1, P2, Q5)
- `M 1-requisitos/05b.09.personas-e-cenarios.md`,
  `M 1-requisitos/05b.10.analise-documental.md` (metadados, após Q4)
- `?? 1-requisitos/_processo/.ondas/{13.plano.md,13.inventario.md,.gitkeep}`
- `?? prompts-llm/_raw/claude-code/11-srs.md`, `prompts-llm/_raw/cursor/10-uml.jsonl`

Mensagem sugerida: `docs(etapa1): fechar onda 13 corretiva pós-MVP`

**Commit 2 — governance/processo (separado, não confundir com a onda 13)**
- `?? docs/0-enquadramento/metodologia-governa.md`
- `?? 1-requisitos/ROADMAP-08-11.md`
- `?? 1-requisitos/_processo/.ondas/{10.plano.md,11.plano.md}`
- `M prompts-llm/00.metodologia.md`, `M prompts-llm/etapa1.prompts.md`
- `?? .cursor/` (README + rules `.mdc` — fazem parte da governance
  multi-agente Cursor; **não ignorar**)
- `?? .gitignore` (criado em 3.1)
- `D .antigravitycli/c7b6804c-….json` (após ignorar `.antigravitycli/`)
- `?? prompts-llm/_raw/cursor/.gitkeep`

Mensagem sugerida: `chore: governance multi-agente + .gitignore`

**Commit 3 — relatório (esqueleto)**
- `?? relatorio/esqueleto.typ`
- (Se decidir mover) `assets/emblema/*.png` ou `relatorio/images/emblema/*.png`

Mensagem sugerida: `docs(relatorio): esqueleto Typst alinhado com template UC`

**Commit 4 — fecho formal da Etapa 1**
Edição final de `CLAUDE.md §4.1` para "**Etapa 1 — concluída** (onda 13
validada 2026-05-26); transição para Etapa 2 — `12.arquitetura.md`" e
`§4.2` movendo onda 13 para `Fechado`.

### 3.4 Outras observações de housekeeping

- **`prompts-llm/_raw/cursor/12-auditoria.md`** referenciado no CHANGELOG da
  onda 12 — não está no `git status` listado; **verificar se foi capturado
  e onde**.
- **`relatorio/project-archive-typst/`** está tracked? Confirmar que o
  template oficial UC está versionado.
- Discrepâncias `CLAUDE.md §4.2 ↔ ficheiros` (Onda 10/11 ausentes da
  tabela, versões `00.scoping.md` sem campo) — corrigir na edição do
  commit 4.

---

## Verificação (após execução do plano)

### Verificação de correções P1–P6

```bash
# P1: deve devolver "Seis sequências"
grep -n "Três sequências\|Seis sequências" 1-requisitos/11.srs.md

# P2: R4 não deve dizer "RBAC" fixado
grep -n "RBAC" 1-requisitos/11.srs.md
# (RBAC pode aparecer no glossário §1.4 mas não em §8.2 R4 / §9 C R4)

# P3: 06 não deve dizer "v12 entrega 198 RFs" como narrativa atual
grep -n "v12 entrega\|Fechado v12" 1-requisitos/06.requisitos-funcionais.md

# P4: 07 corpo deve estar coerente com v2
grep -n "versão \*\*v1\*\*\|congelada 2026-05-25" 1-requisitos/07.requisitos-nao-funcionais.md

# P6: nota de pé sobre divergência §3.10 em 06
grep -n "absorção\|absorções\|13.inventario" 1-requisitos/06.requisitos-funcionais.md
```

### Verificação de coerência cruzada global

```bash
# Confirmar nenhuma referência viva a Pós-MVP em RF-OPC-24 / NFR-PRI-02 / NFR-LEG-01
grep -ni "RF-OPC-24.*Pós-MVP\|NFR-PRI-02.*Pós-MVP\|NFR-LEG-01.*Pós-MVP" \
  1-requisitos/05c.sintese-de-necessidades.md \
  1-requisitos/06.requisitos-funcionais.md \
  1-requisitos/07.requisitos-nao-funcionais.md \
  1-requisitos/11.srs.md

# Confirmar contagens batem (188 MVP + 10 Pós-MVP = 198) em todos os artefactos
grep -n "188\|198\|10 Pós" 1-requisitos/{05c,06,07,11}*.md 1-requisitos/_processo/.ondas/13.inventario.md
```

### Verificação de housekeeping

```bash
git status --short                       # sem ?? esperados; só remanescentes
git log --oneline -5                     # 4 novos commits visíveis
ls -la .gitignore                        # existe
[ ! -d frontend ] || ls frontend/        # idealmente vazio ou movido
test -f assets/emblema/*.png        # ou em relatorio/images/, conforme decisão
```

### Verificação final (smoke)

- `CLAUDE.md §4.1` declara Etapa 1 **concluída** e §4.3 aponta para
  `12.arquitetura.md`.
- `docs/CHANGELOG-etapa1.md` tem entrada de fecho 2026-05-26 com
  remissão para os 4 commits.
- Working tree limpo (`git status` vazio).

## Ficheiros críticos (mapa rápido)

| Artefacto | Acção | Tipo |
|-----------|-------|------|
| `1-requisitos/11.srs.md` | Corrigir P1 (§7.2) + P2 (§8.2 R4) + Q5 (§10.3) | Edição cirúrgica |
| `1-requisitos/06.requisitos-funcionais.md` | Corrigir P3 (§1/§3) + P6 (nota §3) | Edição cirúrgica |
| `1-requisitos/07.requisitos-nao-funcionais.md` | Corrigir P4 (§0/§Ap.B) | Edição cirúrgica |
| `1-requisitos/05c.sintese-de-necessidades.md` | Corrigir P5 (§5 L7-residual) | Edição cirúrgica |
| `1-requisitos/_processo/.ondas/13.inventario.md` | Validar Q1–Q5 com utilizador | Validação |
| `.gitignore` | Criar | Novo |
| `frontend/images/` | Mover (decisão do utilizador) | Reestruturação |
| `CLAUDE.md §4` | Atualizar §4.1/§4.2/§4.3 após commits | Edição |

## Notas de execução

1. **Plan mode**: este ficheiro é o plano; nada deve ser editado nos
   artefactos até sair de plan mode e o utilizador aprovar.
2. **Ordem**: validações Q1–Q5 **antes** das correções P1–P6, porque Q1
   pode implicar recuar R7/R8 (e isso afeta P3) e Q5 entra como uma
   correção em si.
3. **Cadência**: respeitar `CLAUDE.md §3.1` — "peça a peça". P1–P6 podem
   ser uma onda só (são todas cirúrgicas, mesmo escopo redacional), os
   commits são outra peça, e o fecho formal é uma terceira.
4. **Sem reabrir decisões**: nenhuma das correções P1–P6 reabre
   decisões; são alinhamentos narrativos pós-onda 13. Idem housekeeping.