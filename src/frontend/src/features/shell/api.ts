import { apiRequest } from '@/lib/api-client';
import type { NavGroupDef } from '@/lib/nav-mestre';

export type MenuSessaoDados = {
  grupos: NavGroupDef[];
  capabilities: string[];
};

export async function authSessaoMenuGet() {
  return apiRequest<MenuSessaoDados>('/auth/sessao/menu');
}
