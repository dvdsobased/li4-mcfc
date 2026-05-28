# Etapa 1 — Registo de Prompts

> **Etapa 1 — Conceção e Engenharia de Requisitos Assistida por LLM**
> Sistema: Plataforma de gestão para o Monte Córdova Futebol Clube (MCFC)
> Período: 25 abril – 14 maio 2026 (encerramento housekeeping)
> Cobre: 00 Scoping, 01 Domínio, 02 Stakeholders, 03 Handover, 04
> Contexto, 05a Plano de Eliciação. As entrevistas (05b.01–06) estão
> em `etapa1.entrevistas.prompts.md`.
> Versão: 1.

Política de registo e convenções: ver `00.metodologia.md`.

---

## 00 — Scoping Inicial

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-25 (22:49 UTC) a 2026-04-26 (00:11 UTC) — uma sessão.
- Mensagens: 16 (8 user, 8 assistant).
- Artefacto: `1-requisitos/00.scoping.md`.
- Sessão raw: `_raw/claude-ai/00-scoping-inicial.json`.

**Prompt-pivô.**

> *(2026-04-25 22:49)*
>
> olá! como primeiro prompt quero que digas se percebes bem o que é o
> trabalho pretendido. Faz as questões que tiveres que fazer para obter
> as informações necessárias para arrancar com o desenvolvimento do
> projeto.

**Iterações principais.**

1. *(22:58)* — Resposta às perguntas iniciais do LLM (tema 2; trabalho a
   solo apesar dos 4 elementos formais; tier "Claude Pro" + Google AI Pro
   + GitHub Copilot Pro estudante).

2. *(23:28) — **decisão fulcral do projeto***. Definição do caso real
   e do princípio metodológico:

   > 1. Isto é uma questão fulcral. Não vamos fazer nada fictício.
   > Vamos fazer algo que vai ser usado por um clube de futebol. Entrei
   > em contacto com o clube da minha terra, Monte Córdova Futebol
   > Clube (...). Contudo, visto que estamos a fazer a plataforma para
   > ser avaliada pelo professor e não pelo clube, quero fazer e quero
   > que faças a plataforma para o professor, e não para o clube. Digo
   > isto para não teres que te preocupar com hospedagem da app
   > (Firebase, etc).

   Esta dupla — *projeto real, entrega académica* — fica como
   restrição fundadora e é re-referenciada em todos os artefactos
   posteriores.

3. *(23:58) — escolha de stack*. Adoção de **NestJS sem experiência
   prévia**, deliberada:

   > Eu estou habituado a Express + estrutura manual, mas por acaso
   > gostava de fazer em NestJS, para aprender enquanto faço e melhorar
   > as minhas hardskills. Não tenho experiência em NestJS, mas achas
   > boa ideia? Im down to whatever.

4. *(00:04, 26 abr) — método de trabalho*. Aceitação da sugestão de
   **um chat por sub-etapa** com handovers:

   > Pronto, sendo assim vou seguir a tua sugestão e fazer um chat para
   > cada etapa. Estavas a dizer "peço-te um sumário/dump do estado
   > para guardares no Project", mas não percebi, não és tu que devias
   > de fazer o sumário?

5. *(00:08) — encerramento*. Pedido das instruções do projeto:

   > antes de ir, com tudo que sabes, diz-me o texto que devia de
   > colocar como instruções do projeto

**Notas.**
- O texto das "instruções do projeto" pedido no final foi a primeira
  versão do que viria a evoluir para `CLAUDE.md`.
- A decisão por PlantUML em vez de Mermaid foi tomada como última
  pergunta da sessão (00:11).

---

## 01 — Domínio e Glossário

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-26 (00:20 UTC).
- Conversa partilhada com 02 e 03; mensagens 1–7 cobrem
  predominantemente o domínio.
- Artefacto: `1-requisitos/01.dominio-e-glossario.md`.
- Sessão raw: `_raw/claude-ai/01-02-dominio-stakeholders.json`.

**Prompt-pivô.**

> *(2026-04-26 00:20)*
>
> Vamos arrancar a Etapa 1. Já tens contexto do scoping no Project Knowledge.

**Iterações principais.**

1. *(00:43)* — Resposta a perguntas estruturadas do LLM sobre escalões,
   filiação federativa, papéis da direção. Estabelece o vocabulário
   organizacional concreto:

   > Seniores, Sub10, Sub11, Sub13, Sub15, Sub17 e Veteranos. (...)
   > Jogamos nas divisões distritais. (...) Presidente, vice,
   > tesoureiro, secretário, vogais. também há cargos como diretor da
   > formação; (...) é um clube pequeno de uma freguesia, é um clube
   > do povo para o povo. (...) ha treinador princiapal e adjunto(s)
   > para cada escalao, o unico que tem compensação é o da equipa
   > principal, o resto é tudo voluntários (...) comunicação
   > completamente informal (grupos de wpp).

2. *(01:06) — **alargamento do âmbito*** para além da gestão desportiva:

   > Centralizar a gestão, não só a desportiva, era o objetivo. Por
   > exemplo: pagamentos online, tais como pagar a mensalidade com
   > MBWay, contabilidade: gastos de bar, agua, luz, gas, GNRs para
   > os jogos, etc, análise tática: os treinadores podem nem querer
   > usar, mas era uma ferramenta interessante de se fazer.

3. *(01:22) — rejeição da arquitetura "módulos opcionais"*:

   > Não. Quero dentro. Faz parte da gestão, e são detalhes que podem
   > dar jeito. (...) Tenho e tens liberdade para dar asas à
   > imaginação, dentro do possível e sensato.

   Aqui o LLM tinha sugerido segregar análise tática ou contabilidade
   como módulos secundários; o utilizador rejeita e justifica
   ambição.

4. *(01:41) — definição operacional do bar e pagamentos*:

   > Tudo pago na hora. Pagamentos com MBWay, só para o número da
   > pessoa que está a atender, não temos multibanco. (...) o bar só
   > abre em dias de jogos.

   Esta é a primeira aparição da **figura "número MBWay de pessoa
   designada"** que viria a ser modelada como S12.

---

## 02 — Identificação e Análise de Stakeholders

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-26 (04:02 UTC) a 2026-04-27 (16:14 UTC) — segunda
  metade da conversa partilhada com 01.
- Artefacto: `1-requisitos/02.stakeholders.md`.
- Sessão raw: `_raw/claude-ai/01-02-dominio-stakeholders.json`.

**Prompt-pivô.**

> *(2026-04-26 04:02)*
>
> Arranca para o #2

**Iterações principais.**

1. *(2026-04-27 15:27) — cardinalidades*:

   > Poderemos assumir uma média de 15/20 atletas por escalão; cerca
   > de 400 [sócios] e ter em atenção que alguns sócios podem ser mais
   > velhos, o que interfere com a quantidade total que realmente vai
   > usar a plataforma; (...) 7 a 10 [direção]. (...) [patrocinadores]
   > Tem, cerca de 30/40. (...) [subsídios] Há subsídios formais, não
   > sei o formato.

2. *(15:53) — **decisão estrutural sobre conta de atleta menor***:

   > Atleta menor >= 10, em média aos 10 anos as crianças já têm o
   > seu próprio telemóvel. Que dizes da possibilidade de não definir
   > uma idade mínima? Deixar a permissão para o seu educando ter ou
   > não conta (ser utilizador) a cargo do EE, por default podemos
   > deixar que sim para >=10, por exemplo.

   Esta troca rejeita o threshold rígido aos 13 anos (alinhado com
   RGPD) e introduz o **EE como decisor**, com referência sugerida
   sem bloqueio. Decisão registada no §11 de `02.stakeholders.md`.

3. *(15:53, continuação) — modelo do bar*:

   > Não sei até que ponto eles registam as vendas no bar, quando vou
   > lá só pago e não vejo ninguém a registar nada. Possibilidade de
   > registar, mas não é obrigatório, o que interessa no fundo é a
   > diferença de dinheiro no fim e no ínicio (o lucro que o bar
   > obteve).

   Origem do modelo "núcleo = delta de caixa por sessão; camada
   opcional = catálogo/stock".

4. *(15:53, continuação) — pessoa designada MBWay (S12)*:

   > o pessoal designado para receber pagamentos pode ser diferente,
   > em diferentes situações. O treinador ou o treinador adjunto para
   > mensalidades dos atletas da formação, pessoal da direção para
   > mensalidades.

   Primeira formulação explícita do que viria a chamar-se
   **designação MBWay contextual**.

**Notas.**
- O ficheiro `02.stakeholders.md` atingiu **v4** em 2026-05-14
  (housekeeping desta sessão); v1–v3 foram produzidas nesta conversa
  claude.ai com refinamento iterativo.

---

## 03 — Handover (chat #1 → chat #2)

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-27 (16:50 UTC) — última troca da conversa de
  01/02.
- Artefacto: `1-requisitos/_processo/03.handover1.md`.
- Sessão raw: `_raw/claude-ai/01-02-dominio-stakeholders.json` (fim).

**Prompt-pivô.**

> *(2026-04-27 16:24)*
>
> Sim avançamos, mas recomendas (achas que aguentas, no fundo),
> continuar neste chat, ou preferes que passe para outro?

**Iteração única.**

> *(16:50)* Sim.

(Aceitação tácita da recomendação do LLM para passar a chat novo, com
produção do documento de handover como ato final do chat #1.)

**Notas.**
- A sub-etapa 03 não constitui uma interação autónoma — é um
  artefacto-ponte que **encerra** o chat de 01/02 e **alimenta** o
  chat seguinte (04/05a). Não tem prompt-pivô próprio.
- Decisão metodológica registada no CLAUDE.md: handovers entre chats
  passaram a ser desencorajados após esta experiência (ver §3.1
  "sem handovers entre chats" do CLAUDE.md). O `03.handover1.md`
  fica como exceção histórica.

---

## 04 — Análise de Contexto e Restrições

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-27 (22:18 UTC) a 2026-04-28 (~10:48 UTC).
- Mensagens 1–6 da conversa partilhada com 05a.
- Artefacto: `1-requisitos/04.contexto-e-restricoes.md`.
- Sessão raw: `_raw/claude-ai/04-05a-contexto-eliciacao.json`.

**Prompt-pivô.**

> *(2026-04-27 22:18)*
>
> Continuamos a Etapa 1. Lê o handover e os artefactos. Avançamos para
> o #3 — Análise de Contexto e Restrições

**Iterações principais.**

1. *(23:17) — push-back na postura defensiva do LLM e definição rica
   do treinador*:

   > Antes de tudo, sobre os avisos que deste no ínicio: foste tu que
   > os fizeste...

   *(O LLM tinha levantado pseudo-riscos sobre fontes — o utilizador
   recusa, lembrando que a base é o conhecimento dele sobre o
   clube.)*

   > Treinador, diria que o Dispositivo Dominante é Misto (...) faz
   > as coisas tipicas à beira do campo, mas no desktop tambem terá
   > variados cenarios, tais como: criar exercícios e jogadas em
   > formato de slide de imagem/renderizaçao de video/gifs desenhando
   > o que quer em vários passos para que os seus jogadores
   > [percebam]...

2. *(23:23) — método de fechar artefactos*:

   > Congela e avança

3. *(2026-04-28 10:48) — **decisão metodológica fundadora sobre
   eliciação simulada***:

   > o trabalho é suposto ser uma simulação, a exceçao aqui somos
   > nós, de certa forma: nao é ficticio, é um projeto para ser
   > vendido ao clube, MAS eu conheço a realidade do clube porque
   > estou inserido nele como ex jogador da formação e adepto assíduo
   > e conhecedor da realidade do clube, tanto de dentro como de
   > fora. sei por alto as necessidades que a plataforma precisará e
   > não precisará, e o que não sei parcialmente o (...)

   Esta troca define o **método de eliciação por entrevistas
   simuladas via LLM com validação cruzada do autor** — pedra
   angular metodológica que fundamenta a secção §2.3 do
   `04.contexto-e-restricoes.md` e §2 do `05a.eliciacao-de-requisitos.md`.

---

## 05a — Plano de Eliciação de Requisitos

**Cabeçalho.**
- Modelo: Claude Opus 4.5.
- Plataforma: claude.ai (web).
- Data: 2026-04-28 (~10:48 UTC).
- Mensagens 7–10 da conversa partilhada com 04.
- Artefacto: `1-requisitos/05a.eliciacao-de-requisitos.md`.
- Sessão raw: `_raw/claude-ai/04-05a-contexto-eliciacao.json`.

**Prompt-pivô.**

> *(2026-04-28 10:48, mesmo turno que a decisão metodológica de 04)*
>
> (Não há prompt-pivô separado — o avanço para 05a foi tácito após o
> congelamento de 04. A construção do plano de eliciação decorreu nas
> trocas finais da mesma conversa, com o LLM a propor o plano e o
> utilizador a validar pontos.)

**Iteração de encerramento.**

> *(11:02)*
>
> no proximo chat tenho que dizer para ele ler as instruções ou ele ja
> o faz autoamticamente? preciso de atualizar a memoria do projeto?

(Encerramento da conversa de claude.ai e transição para o chat das
entrevistas, registado em `etapa1.entrevistas.prompts.md`.)

**Notas.**
- O `05a` foi parcialmente refinado mais tarde, em 2026-05-13/14, no
  contexto Claude Code (sessão
  `_raw/claude-code/05b.06-entrevista-s12-e-encerramento-etapa1.session.jsonl`)
  — registado na entrevista S12 e no housekeeping da Etapa 1.

---

## 05c — Síntese de Necessidades

**Cabeçalho.**
- Modelo: Claude Opus (subagent implementer).
- Plataforma: Claude Code / Cursor.
- Data: 2026-05-20/21.
- Artefacto: `1-requisitos/05c.sintese-de-necessidades.md` (v1 → v2).
- Método: subagent-driven-development; plano `arranca-snoopy-hamming.md`.
- Sessão: chat 2026-05-20/21 (ver `00.metodologia.md` §2.3).

**Prompt-pivô (paráfrase do arranque).**

> Consolidar as 296 necessidades de `05b.01..10` em síntese por área
> funcional §3.1–§3.11, princípios §2, conflitos §4, lacunas §5, OOS §6,
> ADRs adiados §7. Sem renumeração de IDs. Fechar L8 com Opção A.

**Iterações principais.**

1. Implementer subagent leu os 10 ficheiros `05b` e produziu v1 completa.
2. Autor validou; v2 corrigiu contagens §3, `N-S02-16/17` em §8.2 Pós-MVP,
   nota metodológica sobre 252+61 vs 296 IDs.
3. Congelamento para alimentar `06` — derivação RF por ondas §3.1..§3.11.

**Notas.** Não há export raw dedicado além do registo em
`00.metodologia.md` §2.3; curadoria desta secção cumpre o enunciado
para a fase de síntese.

---

## 06 — Requisitos Funcionais (ondas)

**Cabeçalho.**
- Modelo: Claude Opus (Cursor / Claude Code).
- Plataforma: Cursor Agent + validação humana por onda.
- Período: 2026-05-25 (ondas §3.2–§3.11 e fecho v12).
- Artefacto: `1-requisitos/06.requisitos-funcionais.md` (v2 → v12).
- Total: **198 RFs**; Apêndice B (rastreio N→RF); Apêndice C (OOS).

**Método de onda (padrão repetido).**

1. Ler `05c §3.X` + `06 §1–2` + secção alvo (lista fechada em
   `1-requisitos/_processo/.onda-atual.md`).
2. Produzir tabela master + tabela de disposição das canónicas.
3. Autor revê; "congela" onda (sem reabrir §3.2–§3.10 após v11 salvo auditoria).
4. Atualizar histórico em `docs/CHANGELOG-etapa1.md`.

**Prompt-pivô típico (exemplo §3.5 Pagamentos).**

> Onda `06 §3.5`: derivar RFs das canónicas MVP/Pós-MVP de `05c §3.5`
> (Pagamentos e PD). Aplicar §2.2 agrupamento só quando atómico.
> Marcar `→ 07` para NFR. Não reabrir §3.1–§3.4.

**Ondas registadas.**

| Onda | Versão | RFs área | Total cum. |
|------|--------|----------|------------|
| §3.1 | v2–v3 | 1 | 1 |
| §3.2 | v3 | 14 | 15 |
| §3.3 | v4 | 15 | 30 |
| §3.4 | v5 | 24 | 54 |
| §3.5 | v6 | 50 | 104 |
| §3.6 | v7 | 32 | 136 |
| §3.7 | v8 | 11 | 147 |
| §3.8 | v9 | 15 | 162 |
| §3.9 | v10 | 9 | 171 |
| §3.10 | v11 | 17 | 188 |
| §3.11 + fecho | v12 | 10 | 198 |

**Fecho v12 (2026-05-25).**

> Onda final: §3.11 (auditoria/temporada/backups), Apêndice B global,
> Apêndice C OOS, §4–§6, Anexo A (3 fichas nucleares). Critério:
> 100 % cobertura canónicas em Apêndice B. Sincronizar `CLAUDE.md` §4
> e `.onda-atual.md` antes de `07`.

**Notas.** Sessões raw Claude Code para ondas intermédias não foram
exportadas individualmente — o rasto primário é o diff Git + este
registo curado + disposições por área no `06`. Para o relatório LI4,
citar `prompts-llm/etapa1.prompts.md` §06 e `00.metodologia.md` §3.

---

## 07 — Requisitos não-funcionais (onda única, 2026-05-25)

**Prompt-pivô (paráfrase).**

> Extrair NFR de `06` Apêndice B (`| 07 |`) e tabelas por área com `→ 07`
> ausentes do Apêndice B (`N-S09a-06`, facetas `N-S01-09`/`N-S08-20`,
> `N-S10-24..26`). Texto canónico em `05c` grep `NFR`. Convenção
> `NFR-<CAT>-NN` por atributo ISO 25010; regra 1:1; zero RF novo.
> Critério de fecho: Apêndice A 34/34; §5.3 pontos de validação.

**Resultado.** `1-requisitos/07.requisitos-nao-funcionais.md` v1 — **34 NFR**
(32 MVP, 2 Pós-MVP). Lacuna documental: 6 IDs não estavam no Apêndice B v12
do `06`; cobertos no Apêndice A do `07` sem reabrir `06`.

**Congelamento (2026-05-25).** §5.3 fechado: métricas como referência demo;
offline → ADR Etapa 2; split RGPD confirmado; Pós-MVP fora da demo.

---

## 08 — User stories (onda única, 2026-05-25)

**Prompt-pivô (paráfrase).**

> Derivar user stories por papel MVP (S01, S02, S03, S05–S07, S09a/b, S10–S13)
> a partir do índice de RFs (`06` §6 / grep) e NFRs de `07` §3.
> Formato Como/quero/para; IDs `US-Sxx-NN`; ≥1 RF por story; critérios NFR
> em aceitação quando aplicável. Não ler `06` integral.

**Resultado.** `1-requisitos/08.user-stories.md` v1 — **37 stories**, Apêndice A
US→RF.

**Congelamento (2026-05-25).** §5.1 fechado: export `RF-FIN-11/13` + NFR-INT;
S04 omitido; 37 US; critérios bar mantidos.

---

## 09 — Casos de uso (onda única, 2026-05-25)

**Prompt-pivô (paráfrase).**

> Avançar onda 09: 15–25 UC nucleares MVP com atores, pré/pós, fluxo e
> alternativas; rastreio `US-*` / `RF-*`; roteiro demo Docker §3.
> Entrada: `08` Apêndice A + §4.3 épicos; `06` Anexo A (3 fichas) + §4.
> Não ler `06` integral.

**Resultado.** `1-requisitos/09.casos-de-uso.md` v1 — **24 UC**; Apêndice A
UC→US/RF; §3 roteiro demo 15 passos.

**Congelamento (2026-05-25).** §5.1: granularidade por fluxo demo; Anexo A.1/A.2
em UC-PAG-01 / UC-RGP-01; S04 omitido.

---
