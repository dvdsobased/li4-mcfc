import { apiRequest } from '@/lib/api-client';

export type PedidoRgpdCreate = {
  tipo: 'acesso' | 'portabilidade' | 'conformidade';
  pessoa_id: string;
  descricao?: string;
};

export type ExportacaoRgpdResumo = {
  id: string;
  estado: string;
  tipo: string;
  pessoa_id: string;
  pessoa_nome: string;
  ficheiro_zip_url: string | null;
  erro_mensagem: string | null;
  criada_em: string;
  concluida_em: string | null;
};

export async function rgpdCriarPedido(body: PedidoRgpdCreate) {
  return apiRequest<{ solicitacao_id: string; exportacao_id: string; estado: string }>(
    '/privacidade/pedido',
    { method: 'POST', body: JSON.stringify(body) },
  );
}

export async function rgpdObterExportacao(id: string) {
  return apiRequest<ExportacaoRgpdResumo>(`/privacidade/exportacoes/${id}`);
}

export async function rgpdDefinirSupervisao(
  pessoaId: string,
  body: { supervisor_utilizador_id: string; activa: boolean },
) {
  return apiRequest<{
    id: string;
    menor_pessoa_id: string;
    supervisor_utilizador_id: string;
    activa: boolean;
  }>(`/pessoas/${pessoaId}/supervisao`, { method: 'PUT', body });
}
