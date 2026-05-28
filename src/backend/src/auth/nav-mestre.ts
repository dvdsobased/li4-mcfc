/**
 * Navegação mestre (16.ui.md §3.2) — filtrada por capabilities efectivas.
 * Subconjunto MVP: rotas já implementadas em Etapa 3.
 */

export type NavItemDef = {
  id: string;
  rotulo: string;
  rota: string;
  capability: string;
  stub?: boolean;
};

export type NavGroupDef = {
  id: string;
  rotulo: string;
  items: NavItemDef[];
};

export const NAV_MESTRE: NavGroupDef[] = [
  {
    id: 'inicio',
    rotulo: 'Início',
    items: [{ id: 'painel', rotulo: 'Painel resumo', rota: '/inicio', capability: '*' }],
  },
  {
    id: 'pagamentos',
    rotulo: 'Pagamentos',
    items: [
      {
        id: 'pag-validar',
        rotulo: 'Validar',
        rota: '/pagamentos/validar',
        capability: 'pag.pagamento.validar',
      },
      {
        id: 'pag-listar',
        rotulo: 'Listagem',
        rota: '/pagamentos',
        capability: 'pag.pagamento.listar',
      },
      {
        id: 'pag-entregas',
        rotulo: 'Entregas PD',
        rota: '/pagamentos/entregas',
        capability: 'pag.entrega.listar',
      },
      {
        id: 'pd-area',
        rotulo: 'Área PD',
        rota: '/pd',
        capability: 'pag.pagamento.criar',
      },
    ],
  },
  {
    id: 'socio',
    rotulo: 'Sócio',
    items: [
      {
        id: 'socio-inicio',
        rotulo: 'Início',
        rota: '/socio',
        capability: 'pag.pagamento.listar',
      },
    ],
  },
  {
    id: 'bar',
    rotulo: 'Bar',
    items: [
      {
        id: 'bar-sessoes',
        rotulo: 'Sessões',
        rota: '/bar/sessoes',
        capability: 'bar.sessao.ler',
      },
    ],
  },
  {
    id: 'campo',
    rotulo: 'Campo',
    items: [
      {
        id: 'campo-eventos',
        rotulo: 'Eventos',
        rota: '/campo/eventos',
        capability: 'campo.evento.listar',
      },
      {
        id: 'campo-formacao',
        rotulo: 'Formação',
        rota: '/campo/formacao',
        capability: 'campo.formacao.relatorio',
      },
    ],
  },
  {
    id: 'organizacao',
    rotulo: 'Organização',
    items: [
      {
        id: 'org-visao-global',
        rotulo: 'Visão global',
        rota: '/organizacao/visao-global',
        capability: 'org.visao.global',
      },
      {
        id: 'org-papeis',
        rotulo: 'Papéis',
        rota: '/organizacao/papeis',
        capability: 'org.papel.ler',
      },
      {
        id: 'org-atribuicoes',
        rotulo: 'Atribuições',
        rota: '/organizacao/atribuicoes',
        capability: 'org.papel.ler',
      },
      {
        id: 'org-operadores-bar',
        rotulo: 'Operadores bar',
        rota: '/organizacao/operadores-bar',
        capability: 'org.bar.pool.ler',
      },
    ],
  },
  {
    id: 'privacidade',
    rotulo: 'Privacidade',
    items: [
      {
        id: 'rgp-pedido',
        rotulo: 'Pedido RGPD',
        rota: '/privacidade/pedido',
        capability: 'rgpd.pedido.criar',
      },
    ],
  },
  {
    id: 'federativo',
    rotulo: 'Federativo',
    items: [
      {
        id: 'fed-inscricoes',
        rotulo: 'Inscrições FPF',
        rota: '/federativo/inscricoes',
        capability: 'federativo.inscricao.ler',
      },
      {
        id: 'fed-export',
        rotulo: 'Export AF Porto',
        rota: '/federativo/exportacoes/portal',
        capability: 'federativo.exportacao.gerar',
      },
    ],
  },
  {
    id: 'admin',
    rotulo: 'Administração',
    items: [
      {
        id: 'admin-temporadas',
        rotulo: 'Temporadas',
        rota: '/admin/temporadas',
        capability: 'temporada.listar',
      },
      {
        id: 'admin-temporadas-abrir',
        rotulo: 'Abrir temporada',
        rota: '/admin/temporadas/abrir',
        capability: 'temporada.abrir',
      },
      {
        id: 'admin-auditoria',
        rotulo: 'Auditoria',
        rota: '/admin/auditoria',
        capability: 'auditoria.evento.ler',
      },
      {
        id: 'admin-transicoes',
        rotulo: 'Transições época',
        rota: '/admin/temporadas/transicoes',
        capability: 'campo.transicao.executar',
      },
    ],
  },
  {
    id: 'financas',
    rotulo: 'Finanças',
    items: [
      {
        id: 'fin-contas',
        rotulo: 'Contas correntes',
        rota: '/financas/contas',
        capability: 'fin.conta.listar',
      },
      {
        id: 'fin-lancamentos',
        rotulo: 'Lançamentos',
        rota: '/financas/lancamentos',
        capability: 'fin.lancamento.listar',
      },
      {
        id: 'fin-conciliacao',
        rotulo: 'Conciliação',
        rota: '/financas/conciliacao',
        capability: 'fin.conciliacao.listar',
      },
      {
        id: 'fin-export',
        rotulo: 'Exportar TOC',
        rota: '/financas/exportacoes/toc',
        capability: 'fin.exportacao.toc',
      },
      {
        id: 'fin-lembretes',
        rotulo: 'Lembretes',
        rota: '/financas/devedores/lembretes',
        capability: 'fin.lembrete.enviar',
      },
    ],
  },
];

export function filterNavByCapabilities(
  capabilities: readonly string[],
): NavGroupDef[] {
  const set = new Set(capabilities);
  return NAV_MESTRE.map((grupo) => ({
    ...grupo,
    items: grupo.items.filter(
      (item) => item.capability === '*' || set.has(item.capability),
    ),
  })).filter((grupo) => grupo.items.length > 0);
}
