import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const CONTEXTO_QUOTAS_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const PAGADOR_SOCIO_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const PAGAMENTO_PENDENTE_1 = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const PAGAMENTO_PENDENTE_2 = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

const MODALIDADE_ID = '11111111-1111-4111-8111-111111111111';
const ESCALAO_ID = '22222222-2222-4222-8222-222222222222';
const PLANTEL_ID = '33333333-3333-4333-8333-333333333333';
const TIPO_TREINO_ID = '44444444-4444-4444-8444-444444444444';
const TIPO_JOGO_ID = '55555555-5555-4555-8555-555555555555';
const EVENTO_JOGO_ID = '66666666-6666-4666-8666-666666666666';
const EVENTO_TREINO_ID = '77777777-7777-4777-8777-777777777777';

const ATLETAS_SEED: Array<{
  pessoaId: string;
  atletaId: string;
  nome: string;
  numero: number;
  posicao: string;
}> = [
  { pessoaId: 'f0000001-0000-4000-8000-000000000001', atletaId: 'a0000001-0000-4000-8000-000000000001', nome: 'João Silva', numero: 1, posicao: 'GR' },
  { pessoaId: 'f0000002-0000-4000-8000-000000000002', atletaId: 'a0000002-0000-4000-8000-000000000002', nome: 'Miguel Costa', numero: 4, posicao: 'DC' },
  { pessoaId: 'f0000003-0000-4000-8000-000000000003', atletaId: 'a0000003-0000-4000-8000-000000000003', nome: 'Rui Pereira', numero: 7, posicao: 'MC' },
  { pessoaId: 'f0000004-0000-4000-8000-000000000004', atletaId: 'a0000004-0000-4000-8000-000000000004', nome: 'Tiago Alves', numero: 9, posicao: 'AV' },
  { pessoaId: 'f0000005-0000-4000-8000-000000000005', atletaId: 'a0000005-0000-4000-8000-000000000005', nome: 'Nuno Santos', numero: 11, posicao: 'AV' },
  { pessoaId: 'f0000006-0000-4000-8000-000000000006', atletaId: 'a0000006-0000-4000-8000-000000000006', nome: 'Pedro Lima', numero: 3, posicao: 'DD' },
  { pessoaId: 'f0000007-0000-4000-8000-000000000007', atletaId: 'a0000007-0000-4000-8000-000000000007', nome: 'André Ferreira', numero: 6, posicao: 'MC' },
  { pessoaId: 'f0000008-0000-4000-8000-000000000008', atletaId: 'a0000008-0000-4000-8000-000000000008', nome: 'Bruno Ribeiro', numero: 10, posicao: 'MO' },
];

const AUTH_CAPABILITIES = [
  'auth.login',
  'auth.sessao.ler',
  'auth.sessao.terminar',
  'auth.contexto.definir',
] as const;

const PAG_CAPABILITIES = [
  'pag.contexto.listar',
  'pag.pd.listar',
  'pag.pagamento.listar',
  'pag.pagamento.ler',
  'pag.pagamento.validar',
  'pag.pagamento.rejeitar',
  'pag.pagamento.criar',
  'pag.pagamento.comprovativo',
  'pag.entrega.listar',
  'pag.entrega.criar',
  'pag.entrega.fechar',
] as const;

const SOCIO_CAPABILITIES = [
  ...AUTH_CAPABILITIES,
  'pag.contexto.listar',
  'pag.pagamento.listar',
  'pag.pagamento.ler',
  'pag.pagamento.criar',
  'pag.pagamento.comprovativo',
] as const;

const CAMPO_CAPABILITIES = [
  'campo.evento.listar',
  'campo.evento.ler',
  'campo.presenca.registar',
  'campo.convocatoria.ler',
  'campo.convocatoria.editar',
  'campo.convocatoria.confirmar',
  'campo.formacao.relatorio',
  'campo.transicao.executar',
  'campo.boleia.ler',
  'campo.boleia.criar',
] as const;

const ESCALAO_SUB17_ID = '88888888-8888-4888-8888-888888888888';
const PLANTEL_SUB17_ID = '99999999-9999-4999-8999-999999999999';

const BACKUP_CAPABILITIES = ['backup.estado.ler'] as const;

const ORG_CAPABILITIES = [
  'org.papel.ler',
  'org.papel.atribuir',
  'org.papel.revogar',
  'org.visao.global',
  'org.bar.pool.ler',
  'temporada.listar',
  'temporada.abrir',
  'auditoria.evento.ler',
  ...BACKUP_CAPABILITIES,
] as const;

const RGP_CAPABILITIES = [
  'rgpd.pedido.criar',
  'rgpd.exportacao.ler',
  'rgpd.conformidade.consultar',
  'rgpd.retencao.executar',
  'rgpd.supervisao.gerir',
] as const;

const FED_CAPABILITIES = [
  'federativo.inscricao.criar',
  'federativo.inscricao.ler',
  'federativo.inscricao.editar',
  'federativo.exportacao.gerar',
  'federativo.gate.override',
] as const;

const CFG_CAPABILITIES = [
  'config.instancia.ler',
  'config.instancia.gerir',
  'config.flag.ler',
  'config.flag.gerir',
  'config.bar.ler',
  'config.bar.gerir',
  'config.catalogo.ler',
] as const;

const TRN_CAPABILITIES = [
  'trn.esquema.listar',
  'trn.esquema.ler',
  'trn.esquema.criar',
  'trn.esquema.editar',
  'trn.esquema.eliminar',
  'trn.exercicio.listar',
  'trn.exercicio.ler',
  'trn.exercicio.criar',
  'trn.exercicio.editar',
  'trn.exercicio.eliminar',
  'trn.exercicio_evento.ler',
  'trn.exercicio_evento.anexar',
  'trn.exercicio_evento.desanexar',
] as const;

const CONFIG_INSTANCIA_ID = 'c0000000-0000-4000-8000-000000000001';
const CONFIG_BAR_ID = 'c0000000-0000-4000-8000-000000000002';
const TIPO_SIT_OFENSIVA_ID = 'd0000001-0000-4000-8000-000000000001';
const ESQUEMA_DEMO_ID = 'e0000001-0000-4000-8000-000000000001';
const EXERCICIO_DEMO_1_ID = 'e0000002-0000-4000-8000-000000000002';
const EXERCICIO_DEMO_2_ID = 'e0000003-0000-4000-8000-000000000003';
const SESSAO_BAR_DEMO_ID = 'b0000001-0000-4000-8000-000000000001';

const BAR_CAPABILITIES = [
  'bar.sessao.abrir',
  'bar.sessao.ler',
  'bar.sessao.fechar',
  'bar.despesa.criar',
  'bar.despesa.ler',
  'bar.mbway.declarar',
  'bar.numerario.declarar',
] as const;

const CATEGORIA_BAR_RECEITA_ID = '88888888-8888-4888-8888-888888888888';
const CENTRO_BAR_ID = '88888888-8888-4888-8888-888888888889';
const CAT_DESPESA_APROV_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const CAT_DESPESA_OFERTA_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
const OPERADOR_BAR_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccc01';
const OPERADOR_JUNIOR_BAR_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccc02';

const FIN_CAPABILITIES = [
  'fin.conta.listar',
  'fin.conta.ler',
  'fin.lancamento.listar',
  'fin.lancamento.criar',
  'fin.lancamento.validar',
  'fin.conciliacao.listar',
  'fin.conciliacao.reconciliar',
  'fin.exportacao.toc',
  'fin.lembrete.enviar',
  'fin.relatorio.ag.gerar',
] as const;

const CATEGORIA_QUOTAS_ID = '88888888-8888-4888-8888-888888888881';
const CENTRO_CLUBE_ID = '88888888-8888-4888-8888-888888888882';
const ESTADO_PENDENTE_ID = '88888888-8888-4888-8888-888888888883';
const ESTADO_CONFIRMADO_ID = '88888888-8888-4888-8888-888888888884';
const CONTA_SOCIO_ID = '88888888-8888-4888-8888-888888888885';
const LANC_PENDENTE_ID = '88888888-8888-4888-8888-888888888886';
const LANC_CONFIRMADO_ID = '88888888-8888-4888-8888-888888888887';
const ITEM_CONC_BAR_ID = '99999999-9999-4999-8999-999999999991';
const ITEM_CONC_ENTREGA_ID = '99999999-9999-4999-8999-999999999992';
const ENTREGA_FIN_ID = '99999999-9999-4999-8999-999999999993';
const PAGAMENTO_VALIDADO_FIN = '99999999-9999-4999-8999-999999999994';

async function upsertPermissao(codigo: string, descricao?: string) {
  return prisma.permissao.upsert({
    where: { codigo },
    create: { codigo, descricao },
    update: { descricao },
  });
}

async function upsertPapel(slug: string, nome: string, capabilityCodes: string[]) {
  const papel = await prisma.papel.upsert({
    where: { slug },
    create: { slug, nome },
    update: { nome },
  });

  const permissaoIds: string[] = [];
  for (const codigo of capabilityCodes) {
    const permissao = await prisma.permissao.findUniqueOrThrow({
      where: { codigo },
    });
    permissaoIds.push(permissao.id);
    await prisma.papelPermissao.upsert({
      where: {
        papelId_permissaoId: {
          papelId: papel.id,
          permissaoId: permissao.id,
        },
      },
      create: { papelId: papel.id, permissaoId: permissao.id },
      update: {},
    });
  }

  await prisma.papelPermissao.deleteMany({
    where: {
      papelId: papel.id,
      permissaoId: { notIn: permissaoIds },
    },
  });

  return papel;
}

async function upsertUtilizador(
  email: string,
  nome: string,
  papelSlug: string,
  temporadaId: string,
  scopes: Prisma.InputJsonValue = {},
) {
  let pessoa = await prisma.pessoa.findFirst({ where: { nome } });
  if (!pessoa) {
    pessoa = await prisma.pessoa.create({ data: { nome } });
  }

  const utilizador = await prisma.utilizador.upsert({
    where: { email },
    create: {
      email,
      pessoaId: pessoa.id,
      activo: true,
    },
    update: { activo: true, pessoaId: pessoa.id },
  });

  const papel = await prisma.papel.findUniqueOrThrow({ where: { slug: papelSlug } });

  const hoje = new Date();
  hoje.setUTCHours(0, 0, 0, 0);

  await prisma.atribuicaoPapel.deleteMany({
    where: { utilizadorId: utilizador.id },
  });

  await prisma.atribuicaoPapel.create({
    data: {
      utilizadorId: utilizador.id,
      papelId: papel.id,
      temporadaId,
      scopes,
      dataInicio: hoje,
    },
  });

  return utilizador;
}

async function seedPagDemo(
  temporadaId: string,
  pdUtilizadorId: string,
  registadoPorId: string,
) {
  await prisma.contextoPagamento.upsert({
    where: { id: CONTEXTO_QUOTAS_ID },
    create: {
      id: CONTEXTO_QUOTAS_ID,
      slug: 'quotas-socios',
      descricao: 'Quotas de sócios',
      valorReferencia: 15,
      activo: true,
    },
    update: {
      descricao: 'Quotas de sócios',
      valorReferencia: 15,
      activo: true,
    },
  });

  await prisma.contextoPagamentoPD.upsert({
    where: {
      contextoPagamentoId_utilizadorId: {
        contextoPagamentoId: CONTEXTO_QUOTAS_ID,
        utilizadorId: pdUtilizadorId,
      },
    },
    create: {
      contextoPagamentoId: CONTEXTO_QUOTAS_ID,
      utilizadorId: pdUtilizadorId,
      telemovelMbway: '+351900000000',
      principal: true,
      activo: true,
    },
    update: {
      telemovelMbway: '+351900000000',
      principal: true,
      activo: true,
    },
  });

  await prisma.pessoa.upsert({
    where: { id: PAGADOR_SOCIO_ID },
    create: {
      id: PAGADOR_SOCIO_ID,
      nome: 'Sócio Demo',
      contacto: '+351911111111',
    },
    update: {
      nome: 'Sócio Demo',
      contacto: '+351911111111',
    },
  });

  const pagamentoBase = {
    temporadaId,
    contextoPagamentoId: CONTEXTO_QUOTAS_ID,
    pagadorPessoaId: PAGADOR_SOCIO_ID,
    pdUtilizadorId,
    canal: 'mbway' as const,
    estado: 'aguarda_validacao' as const,
    valor: 15,
    comprovativoUrl: '/uploads/demo-comprovativo.png',
    periodoReferencia: '2025/2026',
    registadoPorId,
  };

  await prisma.pagamento.upsert({
    where: { id: PAGAMENTO_PENDENTE_1 },
    create: { id: PAGAMENTO_PENDENTE_1, ...pagamentoBase },
    update: {
      ...pagamentoBase,
      motivoRejeicao: null,
      responsavelId: null,
      estado: 'aguarda_validacao',
    },
  });

  await prisma.pagamento.upsert({
    where: { id: PAGAMENTO_PENDENTE_2 },
    create: { id: PAGAMENTO_PENDENTE_2, ...pagamentoBase },
    update: {
      ...pagamentoBase,
      motivoRejeicao: null,
      responsavelId: null,
      estado: 'aguarda_validacao',
    },
  });
}

async function seedOpcDemo(temporadaId: string) {
  await prisma.modalidade.upsert({
    where: { id: MODALIDADE_ID },
    create: { id: MODALIDADE_ID, nome: 'Futebol', activa: true },
    update: { nome: 'Futebol', activa: true },
  });

  await prisma.escalao.upsert({
    where: { id: ESCALAO_ID },
    create: {
      id: ESCALAO_ID,
      modalidadeId: MODALIDADE_ID,
      nomeSubN: 'Sub-15 Iniciados',
      nomeFpf: 'Sub-15',
      genero: 'masculino',
      activo: true,
    },
    update: {
      nomeSubN: 'Sub-15 Iniciados',
      activo: true,
    },
  });

  await prisma.plantel.upsert({
    where: { id: PLANTEL_ID },
    create: {
      id: PLANTEL_ID,
      escalaoId: ESCALAO_ID,
      temporadaId,
      designacao: 'Plantel principal Sub-15',
    },
    update: { designacao: 'Plantel principal Sub-15' },
  });

  await prisma.tipoEventoCampo.upsert({
    where: { slug: 'treino' },
    create: {
      id: TIPO_TREINO_ID,
      slug: 'treino',
      nome: 'Treino',
      activo: true,
    },
    update: { nome: 'Treino', activo: true },
  });

  await prisma.tipoEventoCampo.upsert({
    where: { slug: 'jogo_oficial' },
    create: {
      id: TIPO_JOGO_ID,
      slug: 'jogo_oficial',
      nome: 'Jogo oficial',
      activo: true,
    },
    update: { nome: 'Jogo oficial', activo: true },
  });

  const tipoTreino = await prisma.tipoEventoCampo.findUniqueOrThrow({
    where: { slug: 'treino' },
  });
  const tipoJogo = await prisma.tipoEventoCampo.findUniqueOrThrow({
    where: { slug: 'jogo_oficial' },
  });

  for (const a of ATLETAS_SEED) {
    await prisma.pessoa.upsert({
      where: { id: a.pessoaId },
      create: { id: a.pessoaId, nome: a.nome },
      update: { nome: a.nome },
    });

    await prisma.atleta.upsert({
      where: { id: a.atletaId },
      create: {
        id: a.atletaId,
        pessoaId: a.pessoaId,
        numeroCamisola: a.numero,
        posicao: a.posicao,
      },
      update: {
        numeroCamisola: a.numero,
        posicao: a.posicao,
      },
    });

    await prisma.plantelAtleta.upsert({
      where: {
        plantelId_atletaId: {
          plantelId: PLANTEL_ID,
          atletaId: a.atletaId,
        },
      },
      create: {
        plantelId: PLANTEL_ID,
        atletaId: a.atletaId,
      },
      update: {},
    });
  }

  await prisma.eventoCampo.upsert({
    where: { id: EVENTO_JOGO_ID },
    create: {
      id: EVENTO_JOGO_ID,
      plantelId: PLANTEL_ID,
      temporadaId,
      tipoEventoCampoId: tipoJogo.id,
      discriminador: 'jogo',
      dataHora: new Date('2026-05-30T15:00:00.000Z'),
      local: 'Campo do Monte Córdova',
      titulo: 'MCFC Sub-15 vs. Joane FC',
      adversario: 'Joane FC',
      competicao: 'AF Porto',
    },
    update: {
      titulo: 'MCFC Sub-15 vs. Joane FC',
      dataHora: new Date('2026-05-30T15:00:00.000Z'),
    },
  });

  await prisma.escalao.upsert({
    where: { id: ESCALAO_SUB17_ID },
    create: {
      id: ESCALAO_SUB17_ID,
      modalidadeId: MODALIDADE_ID,
      nomeSubN: 'Sub-17 Juvenis',
      nomeFpf: 'Sub-17',
      genero: 'masculino',
      activo: true,
    },
    update: { nomeSubN: 'Sub-17 Juvenis', activo: true },
  });

  await prisma.plantel.upsert({
    where: { id: PLANTEL_SUB17_ID },
    create: {
      id: PLANTEL_SUB17_ID,
      escalaoId: ESCALAO_SUB17_ID,
      temporadaId,
      designacao: 'Plantel Sub-17 (destino transição demo)',
    },
    update: { designacao: 'Plantel Sub-17 (destino transição demo)' },
  });

  const ATLETA_TRANSICAO_ID = 'a0000002-0000-4000-8000-000000000002';
  await prisma.plantelAtleta.deleteMany({
    where: {
      atletaId: ATLETA_TRANSICAO_ID,
      plantelId: { not: PLANTEL_ID },
    },
  });
  await prisma.plantelAtleta.upsert({
    where: {
      plantelId_atletaId: {
        plantelId: PLANTEL_ID,
        atletaId: ATLETA_TRANSICAO_ID,
      },
    },
    create: {
      plantelId: PLANTEL_ID,
      atletaId: ATLETA_TRANSICAO_ID,
    },
    update: {},
  });

  await prisma.eventoCampo.upsert({
    where: { id: EVENTO_TREINO_ID },
    create: {
      id: EVENTO_TREINO_ID,
      plantelId: PLANTEL_ID,
      temporadaId,
      tipoEventoCampoId: tipoTreino.id,
      discriminador: 'treino',
      dataHora: new Date('2026-05-28T17:30:00.000Z'),
      local: 'Campo do Monte Córdova',
      titulo: 'Treino — finalização',
      foco: 'Finalização',
      duracaoMin: 90,
    },
    update: {
      titulo: 'Treino — finalização',
      dataHora: new Date('2026-05-28T17:30:00.000Z'),
    },
  });
}

async function seedFinDemo(
  temporadaId: string,
  pdUtilizadorId: string,
  tesoureiroId: string,
) {
  await prisma.categoriaFinanceira.upsert({
    where: { id: CATEGORIA_QUOTAS_ID },
    create: {
      id: CATEGORIA_QUOTAS_ID,
      codigo: 'QUOTAS',
      nome: 'Quotas de sócios',
      tipo: 'receita',
      activa: true,
    },
    update: { nome: 'Quotas de sócios', activa: true },
  });

  await prisma.centroCusto.upsert({
    where: { id: CENTRO_CLUBE_ID },
    create: {
      id: CENTRO_CLUBE_ID,
      slug: 'clube',
      nome: 'Clube geral',
      activo: true,
    },
    update: { nome: 'Clube geral', activo: true },
  });

  await prisma.estadoCicloPagamento.upsert({
    where: { id: ESTADO_PENDENTE_ID },
    create: {
      id: ESTADO_PENDENTE_ID,
      slug: 'pendente',
      nome: 'Pendente',
      ordem: 1,
      activo: true,
    },
    update: { nome: 'Pendente', activo: true },
  });

  await prisma.estadoCicloPagamento.upsert({
    where: { id: ESTADO_CONFIRMADO_ID },
    create: {
      id: ESTADO_CONFIRMADO_ID,
      slug: 'confirmado',
      nome: 'Confirmado',
      ordem: 3,
      activo: true,
    },
    update: { nome: 'Confirmado', activo: true },
  });

  await prisma.contaCorrente.upsert({
    where: { id: CONTA_SOCIO_ID },
    create: {
      id: CONTA_SOCIO_ID,
      pessoaId: PAGADOR_SOCIO_ID,
      tipoRegime: 'socio',
      activa: true,
    },
    update: { activa: true },
  });

  const hoje = new Date();
  hoje.setUTCHours(0, 0, 0, 0);

  await prisma.lancamentoFinanceiro.upsert({
    where: { id: LANC_PENDENTE_ID },
    create: {
      id: LANC_PENDENTE_ID,
      temporadaId,
      categoriaId: CATEGORIA_QUOTAS_ID,
      centroCustoId: CENTRO_CLUBE_ID,
      contaCorrenteId: CONTA_SOCIO_ID,
      estadoCicloId: ESTADO_PENDENTE_ID,
      montante: 30,
      sentido: 'receita',
      dataMovimento: hoje,
      dataImputacao: hoje,
      descricao: 'Quota manual seed FIN',
      origemTipo: 'manual',
      registadoPorId: tesoureiroId,
    },
    update: {
      estadoCicloId: ESTADO_PENDENTE_ID,
      descricao: 'Quota manual seed FIN',
    },
  });

  await prisma.lancamentoFinanceiro.upsert({
    where: { id: LANC_CONFIRMADO_ID },
    create: {
      id: LANC_CONFIRMADO_ID,
      temporadaId,
      categoriaId: CATEGORIA_QUOTAS_ID,
      centroCustoId: CENTRO_CLUBE_ID,
      contaCorrenteId: CONTA_SOCIO_ID,
      estadoCicloId: ESTADO_CONFIRMADO_ID,
      montante: 15,
      sentido: 'receita',
      dataMovimento: hoje,
      dataImputacao: hoje,
      descricao: 'Quota confirmada seed export TOC',
      origemTipo: 'manual',
      registadoPorId: tesoureiroId,
      responsavelId: tesoureiroId,
    },
    update: {
      estadoCicloId: ESTADO_CONFIRMADO_ID,
    },
  });

  await prisma.itemConciliacao.upsert({
    where: { id: ITEM_CONC_BAR_ID },
    create: {
      id: ITEM_CONC_BAR_ID,
      origemTipo: 'numerario_bar',
      origemId: 'sessao-bar-demo-2026-0026',
      estado: 'pendente',
      valor: 412,
    },
    update: { estado: 'pendente', valor: 412 },
  });

  await prisma.pagamento.upsert({
    where: { id: PAGAMENTO_VALIDADO_FIN },
    create: {
      id: PAGAMENTO_VALIDADO_FIN,
      temporadaId,
      contextoPagamentoId: CONTEXTO_QUOTAS_ID,
      pagadorPessoaId: PAGADOR_SOCIO_ID,
      pdUtilizadorId,
      canal: 'mbway',
      estado: 'validado',
      valor: 20,
      periodoReferencia: '2025/2026',
      registadoPorId: pdUtilizadorId,
      responsavelId: tesoureiroId,
    },
    update: {
      estado: 'validado',
      responsavelId: tesoureiroId,
    },
  });

  await prisma.entregaPD.upsert({
    where: { id: ENTREGA_FIN_ID },
    create: {
      id: ENTREGA_FIN_ID,
      pdUtilizadorId,
      identificador: 'ENT-FIN-SEED-01',
      estado: 'entregue',
      total: 20,
      dataFecho: hoje,
      pagamentos: {
        create: [{ pagamentoId: PAGAMENTO_VALIDADO_FIN }],
      },
    },
    update: {
      estado: 'entregue',
      total: 20,
      dataFecho: hoje,
    },
  });

  await prisma.itemConciliacao.upsert({
    where: { id: ITEM_CONC_ENTREGA_ID },
    create: {
      id: ITEM_CONC_ENTREGA_ID,
      origemTipo: 'entrega_pd',
      origemId: ENTREGA_FIN_ID,
      estado: 'pendente',
      valor: 20,
    },
    update: { estado: 'pendente', valor: 20 },
  });
}

const AREA_DESPORTO_ID = 'aaaa1111-1111-4111-8111-111111111111';

async function seedRgpFedDemo(temporadaId: string) {
  const politicas = [
    {
      slug: 'inscricoes_federativas',
      rotulo: 'Inscrições e dados federativos do atleta',
      unidade: 'temporadas' as const,
      valor: 5,
      accao: 'anonimizar' as const,
    },
    {
      slug: 'presencas_eventos',
      rotulo: 'Presenças, convocatórias, eventos de jogo',
      unidade: 'temporadas' as const,
      valor: 5,
      accao: 'anonimizar' as const,
    },
    {
      slug: 'comunicacoes_operacionais',
      rotulo: 'Comunicações operacionais',
      unidade: 'temporadas' as const,
      valor: 1,
      accao: 'eliminar' as const,
    },
    {
      slug: 'logs_auditoria',
      rotulo: 'Trilho de auditoria',
      unidade: 'temporadas' as const,
      valor: 5,
      accao: 'arquivar' as const,
    },
    {
      slug: 'dados_contabilisticos',
      rotulo: 'Mensalidades, quotas, lançamentos, DR',
      unidade: 'anos_civis' as const,
      valor: 10,
      accao: 'arquivar' as const,
    },
    {
      slug: 'comprovativos_pagamento',
      rotulo: 'Comprovativos e anexos de pagamento',
      unidade: 'anos_civis' as const,
      valor: 10,
      accao: 'arquivar' as const,
    },
    {
      slug: 'patrocinadores',
      rotulo: 'Patrocinadores e contratos',
      unidade: 'temporadas_apos_cessacao' as const,
      valor: 5,
      accao: 'anonimizar' as const,
    },
    {
      slug: 'menores_pos_saida',
      rotulo: 'Dados identificáveis de menor após saída',
      unidade: 'temporadas' as const,
      valor: 1,
      accao: 'anonimizar' as const,
    },
  ];

  for (const p of politicas) {
    await prisma.politicaRetencao.upsert({
      where: { categoriaSlug: p.slug },
      create: {
        categoriaSlug: p.slug,
        rotulo: p.rotulo,
        unidade: p.unidade,
        valor: p.valor,
        accaoFim: p.accao,
        activo: true,
      },
      update: {
        rotulo: p.rotulo,
        unidade: p.unidade,
        valor: p.valor,
        accaoFim: p.accao,
        activo: true,
      },
    });
  }

  await prisma.gateFederativoConfig.deleteMany({});
  await prisma.gateFederativoConfig.create({
    data: { gateModo: 'consultivo' },
  });

  const colunasAf = [
    { interna: 'pessoa.nome', portal: 'Nome', obrigatorio: true },
    { interna: 'pessoa.data_nascimento', portal: 'DataNascimento', obrigatorio: true },
    { interna: 'pessoa.numero_identificacao', portal: 'NumeroIdentificacao', obrigatorio: false },
    { interna: 'escalao.nome_fpf', portal: 'EscalaoFPF', obrigatorio: true },
    { interna: 'inscricao.numero_federado', portal: 'NumeroFederado', obrigatorio: false },
    { interna: 'temporada.rotulo_federativo', portal: 'Epoca', obrigatorio: true },
  ];
  for (const c of colunasAf) {
    await prisma.mapeamentoColunaAfPorto.upsert({
      where: { colunaPortal: c.portal },
      create: {
        colunaInterna: c.interna,
        colunaPortal: c.portal,
        obrigatorio: c.obrigatorio,
        activo: true,
      },
      update: {
        colunaInterna: c.interna,
        obrigatorio: c.obrigatorio,
        activo: true,
      },
    });
  }

  await prisma.temporada.update({
    where: { id: temporadaId },
    data: { rotuloFederativo: '2025/26' },
  });

  for (const a of ATLETAS_SEED) {
    await prisma.pessoa.update({
      where: { id: a.pessoaId },
      data: {
        numeroIdentificacao: `ID-${a.pessoaId.slice(0, 8)}`,
        dataNascimento: new Date('2010-05-15'),
      },
    });
    await prisma.consentimentoRgpd.upsert({
      where: { id: `consent-${a.pessoaId}` },
      create: {
        id: `consent-${a.pessoaId}`,
        pessoaId: a.pessoaId,
        finalidade: 'tratamento_dados_federativo',
        aceite: true,
      },
      update: { aceite: true, revogadoEm: null },
    });
  }

  const estados: Array<{ atletaId: string; estado: 'regularizada' | 'irregular' }> = [
    { atletaId: 'a0000001-0000-4000-8000-000000000001', estado: 'regularizada' },
    { atletaId: 'a0000002-0000-4000-8000-000000000002', estado: 'regularizada' },
    { atletaId: 'a0000003-0000-4000-8000-000000000003', estado: 'regularizada' },
    { atletaId: 'a0000004-0000-4000-8000-000000000004', estado: 'irregular' },
  ];

  for (const row of estados) {
    const atleta = await prisma.atleta.findUniqueOrThrow({ where: { id: row.atletaId } });
    const inscricaoId = `insc-${row.atletaId}`;
    await prisma.inscricaoFpf.upsert({
      where: { id: inscricaoId },
      create: {
        id: inscricaoId,
        pessoaId: atleta.pessoaId,
        temporadaId,
        escalaoId: ESCALAO_ID,
        estado: row.estado,
        numeroFederado: row.estado === 'regularizada' ? `FPF-${row.atletaId.slice(-4)}` : null,
      },
      update: {
        estado: row.estado,
        numeroFederado: row.estado === 'regularizada' ? `FPF-${row.atletaId.slice(-4)}` : null,
      },
    });
  }
}

async function seedOrgAudDemo(temporadaId: string) {
  const politicas: Array<{
    dominio: string;
    politicaDefault: 'HERDAR' | 'COPIAR' | 'RESETAR' | 'NAO_APLICAR';
  }> = [
    { dominio: 'org.estrutura_colegial', politicaDefault: 'HERDAR' },
    { dominio: 'fin.categorias', politicaDefault: 'HERDAR' },
    { dominio: 'pag.contextos_pd', politicaDefault: 'HERDAR' },
    { dominio: 'bar.pool_operadores', politicaDefault: 'HERDAR' },
    { dominio: 'dom.escaloes_modalidades', politicaDefault: 'HERDAR' },
    { dominio: 'opc.planteis', politicaDefault: 'COPIAR' },
    { dominio: 'opc.calendario', politicaDefault: 'RESETAR' },
    { dominio: 'opc.presencas_estatisticas', politicaDefault: 'RESETAR' },
    { dominio: 'fin.lancamentos_pagamentos', politicaDefault: 'NAO_APLICAR' },
  ];

  for (const p of politicas) {
    await prisma.politicaRolloverDominio.upsert({
      where: { dominio: p.dominio },
      create: {
        dominio: p.dominio,
        politicaDefault: p.politicaDefault,
        permiteOverrideAbertura: false,
      },
      update: { politicaDefault: p.politicaDefault },
    });
  }

  await prisma.areaResponsabilidade.upsert({
    where: { id: AREA_DESPORTO_ID },
    create: {
      id: AREA_DESPORTO_ID,
      nome: 'Desporto',
      activa: true,
    },
    update: { activa: true },
  });
}

async function main() {
  await prisma.contextoSessaoUtilizador.deleteMany({});

  const capsComPag = [
    ...AUTH_CAPABILITIES,
    ...PAG_CAPABILITIES,
    ...FIN_CAPABILITIES,
  ];
  const capsPresidente = [
    ...capsComPag,
    ...ORG_CAPABILITIES,
    ...CFG_CAPABILITIES,
    ...RGP_CAPABILITIES,
    ...FED_CAPABILITIES,
  ];
  const capsTreinador = [
    ...AUTH_CAPABILITIES,
    ...CAMPO_CAPABILITIES,
    ...TRN_CAPABILITIES,
    'config.catalogo.ler',
    'pag.contexto.listar',
    'pag.pagamento.listar',
    'pag.pagamento.ler',
    'federativo.exportacao.gerar',
  ];
  const capsEncarregado = [
    ...AUTH_CAPABILITIES,
    'campo.evento.listar',
    'campo.evento.ler',
    'campo.convocatoria.ler',
    'campo.convocatoria.confirmar',
    'campo.boleia.ler',
    'campo.boleia.criar',
    'rgpd.supervisao.gerir',
  ] as const;
  const capsDiretorFormacao = [
    ...AUTH_CAPABILITIES,
    'campo.evento.listar',
    'campo.formacao.relatorio',
    'campo.transicao.executar',
  ] as const;

  const allCapsSet = new Set([
    ...AUTH_CAPABILITIES,
    ...PAG_CAPABILITIES,
    ...CAMPO_CAPABILITIES,
    ...FIN_CAPABILITIES,
    ...ORG_CAPABILITIES,
    ...BAR_CAPABILITIES,
    ...CFG_CAPABILITIES,
    ...TRN_CAPABILITIES,
    ...RGP_CAPABILITIES,
    ...FED_CAPABILITIES,
    ...capsEncarregado,
    ...capsDiretorFormacao,
  ]);
  for (const codigo of allCapsSet) {
    await upsertPermissao(codigo, `Seed demo — ${codigo}`);
  }

  await upsertPapel('presidente', 'Presidente', capsPresidente);
  await upsertPapel('tesoureiro', 'Tesoureiro', capsComPag);
  await upsertPapel('treinador', 'Treinador', capsTreinador);
  await upsertPapel('encarregado_educacao', 'Encarregado de Educação', [
    ...capsEncarregado,
  ]);
  await upsertPapel('diretor_formacao', 'Diretor da Formação', [
    ...capsDiretorFormacao,
  ]);
  await upsertPapel('pd_mbway', 'Pessoa Designada MBWay', [
    ...AUTH_CAPABILITIES,
    'pag.contexto.listar',
    'pag.pagamento.listar',
    'pag.pagamento.ler',
    'pag.pagamento.criar',
    'pag.pagamento.comprovativo',
    'pag.entrega.listar',
    'pag.entrega.criar',
    'pag.entrega.fechar',
  ]);
  await upsertPapel('socio', 'Sócio', [...SOCIO_CAPABILITIES]);
  await upsertPapel('operador_bar', 'Operador de bar', [...BAR_CAPABILITIES]);
  await upsertPapel('operador_bar_junior', 'Operador de bar (junior)', [
    ...AUTH_CAPABILITIES,
    'bar.sessao.abrir',
    'bar.sessao.ler',
    'bar.despesa.criar',
    'bar.despesa.ler',
    'bar.mbway.declarar',
    'bar.numerario.declarar',
  ]);

  const temporada = await prisma.temporada.upsert({
    where: { id: TEMPORADA_ID },
    create: {
      id: TEMPORADA_ID,
      nome: '2025/2026',
      dataInicio: new Date('2025-07-01'),
      dataFim: new Date('2026-06-30'),
      activa: true,
      estado: 'activa',
    },
    update: {
      activa: true,
      estado: 'activa',
    },
  });

  await prisma.temporada.updateMany({
    where: { id: { not: temporada.id } },
    data: { activa: false },
  });

  await upsertUtilizador(
    'presidente@mcfc.demo',
    'Presidente Demo',
    'presidente',
    temporada.id,
  );
  const tesoureiro = await upsertUtilizador(
    'tesoureiro@mcfc.demo',
    'Tesoureiro Demo',
    'tesoureiro',
    temporada.id,
  );
  await upsertUtilizador(
    'treinador@mcfc.demo',
    'Treinador Demo',
    'treinador',
    temporada.id,
    { escalao_id: ESCALAO_ID },
  );
  await upsertUtilizador(
    'encarregado@mcfc.demo',
    'Encarregado Educação Demo',
    'encarregado_educacao',
    temporada.id,
    {
      escalao_id: ESCALAO_ID,
      atleta_ids: ['a0000001-0000-4000-8000-000000000001'],
    },
  );
  await upsertUtilizador(
    'formacao@mcfc.demo',
    'Diretor Formação Demo',
    'diretor_formacao',
    temporada.id,
    { global: true },
  );
  const pd = await upsertUtilizador('pd@mcfc.demo', 'PD MBWay Demo', 'pd_mbway', temporada.id);

  await prisma.pessoa.update({
    where: { id: PAGADOR_SOCIO_ID },
    data: { nome: 'Sócio Demo' },
  });

  const socioUtilizador = await prisma.utilizador.upsert({
    where: { email: 'socio@mcfc.demo' },
    create: {
      email: 'socio@mcfc.demo',
      pessoaId: PAGADOR_SOCIO_ID,
      activo: true,
    },
    update: { activo: true, pessoaId: PAGADOR_SOCIO_ID },
  });

  const papelSocio = await prisma.papel.findUniqueOrThrow({ where: { slug: 'socio' } });
  const hoje = new Date();
  hoje.setUTCHours(0, 0, 0, 0);
  await prisma.atribuicaoPapel.deleteMany({ where: { utilizadorId: socioUtilizador.id } });
  await prisma.atribuicaoPapel.create({
    data: {
      utilizadorId: socioUtilizador.id,
      papelId: papelSocio.id,
      temporadaId: temporada.id,
      dataInicio: hoje,
    },
  });

  await seedPagDemo(temporada.id, pd.id, tesoureiro.id);
  await seedOpcDemo(temporada.id);
  await seedFinDemo(temporada.id, pd.id, tesoureiro.id);
  await seedOrgAudDemo(temporada.id);
  await seedRgpFedDemo(temporada.id);
  await seedBarDemo(temporada.id);
  await seedCfgTrnDemo();

  console.log('Seed Ondas 19–21 CFG+TRN concluído:', {
    temporada: temporada.nome,
    escalao: ESCALAO_ID,
    eventos: [EVENTO_JOGO_ID, EVENTO_TREINO_ID],
    utilizadores: [
      'presidente@mcfc.demo',
      'tesoureiro@mcfc.demo',
      'treinador@mcfc.demo',
      'encarregado@mcfc.demo',
      'formacao@mcfc.demo',
      'pd@mcfc.demo',
      'socio@mcfc.demo',
      'operador@mcfc.demo',
      'operador-junior@mcfc.demo',
    ],
  });
}

async function seedBarDemo(temporadaId: string) {
  await prisma.categoriaFinanceira.upsert({
    where: { id: CATEGORIA_BAR_RECEITA_ID },
    create: {
      id: CATEGORIA_BAR_RECEITA_ID,
      codigo: 'BAR_RECEITA',
      nome: 'Receita bar',
      tipo: 'receita',
      activa: true,
    },
    update: { nome: 'Receita bar', activa: true },
  });

  await prisma.centroCusto.upsert({
    where: { id: CENTRO_BAR_ID },
    create: {
      id: CENTRO_BAR_ID,
      slug: 'bar',
      nome: 'Bar',
      activo: true,
    },
    update: { nome: 'Bar', activo: true },
  });

  const categoriasDespesa = [
    {
      id: CAT_DESPESA_APROV_ID,
      slug: 'aprovisionamento',
      nome: 'Aprovisionamento',
      ordem: 1,
    },
    {
      id: CAT_DESPESA_OFERTA_ID,
      slug: 'ofertas',
      nome: 'Ofertas',
      ordem: 2,
    },
  ];
  for (const cat of categoriasDespesa) {
    await prisma.categoriaDespesaBar.upsert({
      where: { id: cat.id },
      create: { ...cat, activa: true },
      update: { nome: cat.nome, ordem: cat.ordem, activa: true },
    });
  }

  const operadorUser = await upsertUtilizador(
    'operador@mcfc.demo',
    'Carlos Mendes (bar)',
    'operador_bar',
    temporadaId,
  );
  await prisma.operadorBar.upsert({
    where: { id: OPERADOR_BAR_ID },
    create: {
      id: OPERADOR_BAR_ID,
      utilizadorId: operadorUser.id,
      veterano: true,
      activo: true,
    },
    update: { veterano: true, activo: true },
  });

  const juniorUser = await upsertUtilizador(
    'operador-junior@mcfc.demo',
    'Ana Silva (bar junior)',
    'operador_bar_junior',
    temporadaId,
  );
  await prisma.operadorBar.upsert({
    where: { id: OPERADOR_JUNIOR_BAR_ID },
    create: {
      id: OPERADOR_JUNIOR_BAR_ID,
      utilizadorId: juniorUser.id,
      veterano: false,
      activo: true,
    },
    update: { veterano: false, activo: true },
  });

  const ontem = new Date();
  ontem.setUTCDate(ontem.getUTCDate() - 1);
  ontem.setUTCHours(18, 0, 0, 0);
  const fechadaEm = new Date(ontem.getTime() + 4 * 60 * 60 * 1000);
  await prisma.sessaoBarOperador.deleteMany({
    where: { sessaoBarId: SESSAO_BAR_DEMO_ID },
  });
  await prisma.sessaoBar.upsert({
    where: { id: SESSAO_BAR_DEMO_ID },
    create: {
      id: SESSAO_BAR_DEMO_ID,
      fundoManeio: 50,
      numerarioCaixa: 180,
      mbwayDeclaradoTotal: 40,
      lucro: 95,
      encerrada: true,
      abertaEm: ontem,
      fechadaEm,
      eventoCampoId: EVENTO_JOGO_ID,
      operadores: {
        create: { operadorBarId: OPERADOR_BAR_ID },
      },
    },
    update: {
      encerrada: true,
      numerarioCaixa: 180,
      lucro: 95,
      fechadaEm,
    },
  });
}

async function seedCfgTrnDemo() {
  await prisma.configuracaoInstancia.upsert({
    where: { id: CONFIG_INSTANCIA_ID },
    create: {
      id: CONFIG_INSTANCIA_ID,
      nomeClube: 'Monte Córdova Futebol Clube',
      morada: 'Monte Córdova, Felgueiras',
      parametrosRigor: { nivel: 'rigoroso_operacional' },
      parametrosAuditoria: { registar_ip_origem: true },
      parametrosBackup: {
        retencao_diarios: 7,
        retencao_semanais: 4,
        hora_local: '03:00',
      },
    },
    update: { nomeClube: 'Monte Córdova Futebol Clube' },
  });

  await prisma.configuracaoBar.upsert({
    where: { id: CONFIG_BAR_ID },
    create: {
      id: CONFIG_BAR_ID,
      nomeEstabelecimento: 'Bar MCFC',
      parametros: { hora_abertura: '18:00', hora_fecho: '23:30' },
    },
    update: { nomeEstabelecimento: 'Bar MCFC' },
  });

  const flags: Array<{
    slug: string;
    nome: string;
    descricao: string;
    impacto: string;
    modulo: string;
    prioridade: 'mvp' | 'pos_mvp' | 'oos';
    defaultActiva: boolean;
    activa: boolean;
  }> = [
    {
      slug: 'bar.stock_aproximado',
      nome: 'Stock aproximado do bar',
      descricao: 'Controlo aproximado de stock por sessão.',
      impacto: 'Operadores registam entradas/saídas aproximadas.',
      modulo: 'BarModule',
      prioridade: 'pos_mvp',
      defaultActiva: false,
      activa: false,
    },
    {
      slug: 'bar.pos_completo',
      nome: 'POS completo',
      descricao: 'Venda item-a-item no bar.',
      impacto: 'Camada defensiva — fora do MVP.',
      modulo: 'BarModule',
      prioridade: 'oos',
      defaultActiva: false,
      activa: false,
    },
  ];

  for (const f of flags) {
    await prisma.funcionalidadeOpcional.upsert({
      where: { slug: f.slug },
      create: {
        slug: f.slug,
        nome: f.nome,
        descricao: f.descricao,
        impactoOperacional: f.impacto,
        moduloAfectado: f.modulo,
        prioridadeMvp: f.prioridade,
        defaultActiva: f.defaultActiva,
        activa: f.activa,
      },
      update: {
        nome: f.nome,
        descricao: f.descricao,
        impactoOperacional: f.impacto,
        moduloAfectado: f.modulo,
        prioridadeMvp: f.prioridade,
        defaultActiva: f.defaultActiva,
      },
    });
  }

  const pecas = [
    ['jogador_proprio', 'Jogador (equipa)', '#1e40af'],
    ['jogador_adversario', 'Jogador (adversário)', '#dc2626'],
    ['guarda_redes_proprio', 'Guarda-redes (equipa)', '#1e40af'],
    ['guarda_redes_adversario', 'Guarda-redes (adversário)', '#dc2626'],
    ['cone', 'Cone', '#f59e0b'],
    ['bola', 'Bola', '#ffffff'],
    ['zona', 'Zona', '#22c55e'],
    ['marca_tatica', 'Marca tática', '#64748b'],
  ] as const;
  for (const [slug, nome, cor] of pecas) {
    await prisma.tipoPecaTatica.upsert({
      where: { slug },
      create: { slug, nome, corPadrao: cor },
      update: { nome, corPadrao: cor },
    });
  }

  const setas = [
    ['movimento_jogador', 'Movimento de jogador', 'continuo'],
    ['passe', 'Passe', 'continuo'],
    ['conducao_bola', 'Condução de bola', 'tracejado'],
    ['drible', 'Drible', 'tracejado'],
    ['recepcao', 'Zona de receção', 'tracejado'],
    ['pressao', 'Linha de pressão', 'continuo'],
  ] as const;
  for (const [slug, nome, traco] of setas) {
    await prisma.tipoSetaTatica.upsert({
      where: { slug },
      create: { slug, nome, tracoPadrao: traco },
      update: { nome, tracoPadrao: traco },
    });
  }

  const situacoes = [
    ['organizacao_ofensiva', 'Organização ofensiva'],
    ['organizacao_defensiva', 'Organização defensiva'],
    ['transicao_ataque', 'Transição para ataque'],
    ['transicao_defesa', 'Transição para defesa'],
    ['bola_parada_ofensiva', 'Bola parada ofensiva'],
    ['bola_parada_defensiva', 'Bola parada defensiva'],
    ['livre_ofensivo', 'Livre ofensivo direto'],
    ['grande_penalidade', 'Grande penalidade'],
    ['lancamento_lateral', 'Lançamento lateral'],
  ] as const;
  for (const [slug, nome] of situacoes) {
    await prisma.tipoSituacaoTatica.upsert({
      where: { slug },
      create: {
        id: slug === 'organizacao_ofensiva' ? TIPO_SIT_OFENSIVA_ID : undefined,
        slug,
        nome,
      },
      update: { nome },
    });
  }

  const categorias = [
    ['aquecimento', 'Aquecimento'],
    ['tecnica_individual', 'Técnica individual'],
    ['jogo_reduzido', 'Jogo reduzido'],
    ['finalizacao', 'Finalização'],
    ['transicao', 'Transição'],
    ['organizacao_tatica', 'Organização tática'],
    ['fisico_bola', 'Físico com bola'],
  ] as const;
  for (const [slug, nome] of categorias) {
    await prisma.categoriaExercicio.upsert({
      where: { slug },
      create: { slug, nome },
      update: { nome },
    });
  }

  const treinador = await prisma.utilizador.findUnique({
    where: { email: 'treinador@mcfc.demo' },
  });
  const catAquecimento = await prisma.categoriaExercicio.findFirst({
    where: { slug: 'aquecimento' },
  });
  const payloadMinimo = {
    versao: 1,
    dimensoes: { largura: 68, altura: 105 },
    pecas: [],
    setas: [],
  };

  if (treinador?.pessoaId && catAquecimento) {
    await prisma.esquemaTatico.upsert({
      where: { id: ESQUEMA_DEMO_ID },
      create: {
        id: ESQUEMA_DEMO_ID,
        titulo: '4-3-3 pressão alta (demo)',
        tipoSituacaoId: TIPO_SIT_OFENSIVA_ID,
        autorPessoaId: treinador.pessoaId,
        payload: payloadMinimo,
      },
      update: { titulo: '4-3-3 pressão alta (demo)' },
    });

    for (const [exId, titulo, pos] of [
      [EXERCICIO_DEMO_1_ID, 'Rondo 4v2', 1],
      [EXERCICIO_DEMO_2_ID, 'Finalização em caixa', 2],
    ] as const) {
      await prisma.exercicio.upsert({
        where: { id: exId },
        create: {
          id: exId,
          titulo,
          categoriaId: catAquecimento.id,
          duracaoMin: 12,
          autorPessoaId: treinador.pessoaId,
          payload: payloadMinimo,
        },
        update: { titulo },
      });
      await prisma.exercicioEvento.upsert({
        where: {
          exercicioId_eventoCampoId: {
            exercicioId: exId,
            eventoCampoId: EVENTO_TREINO_ID,
          },
        },
        create: {
          exercicioId: exId,
          eventoCampoId: EVENTO_TREINO_ID,
          posicaoSessao: pos,
        },
        update: { posicaoSessao: pos },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
