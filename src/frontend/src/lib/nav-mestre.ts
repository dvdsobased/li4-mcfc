/**
 * Navegação mestre — espelha backend `nav-mestre.ts` (16.ui.md §3.2).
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
        id: 'pag-quotas-escalao',
        rotulo: 'Quotas escalão',
        rota: '/pagamentos/quotas-escalao',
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
      {
        id: 'tatica-esquemas',
        rotulo: 'Esquemas táticos',
        rota: '/tatica/esquemas',
        capability: 'trn.esquema.listar',
      },
      {
        id: 'tatica-exercicios',
        rotulo: 'Exercícios',
        rota: '/tatica/exercicios',
        capability: 'trn.exercicio.listar',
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
        id: 'admin-backups',
        rotulo: 'Backups',
        rota: '/admin/backups',
        capability: 'backup.estado.ler',
      },
      {
        id: 'admin-instancia',
        rotulo: 'Instância',
        rota: '/admin/instancia',
        capability: 'config.instancia.ler',
      },
      {
        id: 'admin-funcionalidades',
        rotulo: 'Funcionalidades',
        rota: '/admin/funcionalidades',
        capability: 'config.flag.ler',
      },
      {
        id: 'admin-bar-config',
        rotulo: 'Config. bar',
        rota: '/admin/bar/config',
        capability: 'config.bar.gerir',
      },
      {
        id: 'admin-catalogos-tatica',
        rotulo: 'Catálogos tática',
        rota: '/admin/catalogos/tatica',
        capability: 'config.catalogo.ler',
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
      {
        id: 'fin-relatorio-ag',
        rotulo: 'Relatório AG',
        rota: '/financas/relatorios/ag',
        capability: 'fin.relatorio.ag.gerar',
      },
    ],
  },
  {
    id: 'comunicacoes',
    rotulo: 'Comunicações',
    items: [
      {
        id: 'com-comunicados',
        rotulo: 'Comunicados',
        rota: '/comunicacoes',
        capability: 'auth.sessao.ler',
      },
      {
        id: 'com-calendario',
        rotulo: 'Calendário',
        rota: '/comunicacoes/calendario',
        capability: 'auth.sessao.ler',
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

/** Treinador/campo-only → shell mobile; PD/sócio → mobile; tesoureiro → admin. */
export function preferMobileShell(capabilities: readonly string[]): boolean {
  const hasCampo = capabilities.includes('campo.evento.listar');
  const hasPagValidar = capabilities.includes('pag.pagamento.validar');
  const hasPagCriar = capabilities.includes('pag.pagamento.criar');
  const isSocioOnly =
    hasPagCriar &&
    !hasPagValidar &&
    !capabilities.includes('pag.entrega.criar');
  if (isSocioOnly) {
    return true;
  }
  if (capabilities.includes('pag.entrega.criar') && !hasPagValidar) {
    return true;
  }
  if (capabilities.includes('bar.sessao.abrir') && !hasPagValidar) {
    return true;
  }
  return hasCampo && !hasPagValidar;
}
