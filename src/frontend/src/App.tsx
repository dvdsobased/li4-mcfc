import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { ShellLayout } from '@/layouts/ShellLayout';
import SocioLayout from '@/layouts/SocioLayout';
import Entrar from '@/routes/auth/Entrar';
import Verificar from '@/routes/auth/Verificar';
import ErroAcesso from '@/routes/erro/Acesso';
import ErroFuncionalidade from '@/routes/erro/Funcionalidade';
import ErroIndisponivel from '@/routes/erro/Indisponivel';
import Inicio from '@/routes/Inicio';
import ValidarPagamentos from '@/routes/pagamentos/ValidarPagamentos';
import QuotasEscalao from '@/routes/pagamentos/QuotasEscalao';
import ListarPagamentos from '@/routes/pagamentos/ListarPagamentos';
import AreaPd from '@/routes/pagamentos/AreaPd';
import RegistarPagamento from '@/routes/pagamentos/RegistarPagamento';
import EntregasPd from '@/routes/pagamentos/EntregasPd';
import SocioDashboard from '@/routes/socio/Dashboard';
import SocioMovimentos from '@/routes/socio/Movimentos';
import SocioPagar from '@/routes/socio/Pagar';
import Eventos from '@/routes/campo/Eventos';
import DetalheEvento from '@/routes/campo/DetalheEvento';
import Boleias from '@/routes/campo/Boleias';
import Convocatoria from '@/routes/campo/Convocatoria';
import Confirmacoes from '@/routes/campo/Confirmacoes';
import Formacao from '@/routes/campo/Formacao';
import Presencas from '@/routes/campo/Presencas';
import Transicoes from '@/routes/admin/Transicoes';
import FinContas from '@/routes/financas/Contas';
import FinContaDetalhe from '@/routes/financas/ContaDetalhe';
import FinLancamentos from '@/routes/financas/Lancamentos';
import FinValidarLancamento from '@/routes/financas/ValidarLancamento';
import FinConciliacao from '@/routes/financas/Conciliacao';
import FinReconciliar from '@/routes/financas/Reconciliar';
import FinExportarToc from '@/routes/financas/ExportarToc';
import FinLembretes from '@/routes/financas/Lembretes';
import OrgPapeis from '@/routes/organizacao/Papeis';
import OrgAtribuicoes from '@/routes/organizacao/Atribuicoes';
import OrgNovaAtribuicao from '@/routes/organizacao/NovaAtribuicao';
import OrgDelegacoes from '@/routes/organizacao/Delegacoes';
import OrgVisaoGlobal from '@/routes/organizacao/VisaoGlobal';
import OrgOperadoresBar from '@/routes/organizacao/OperadoresBar';
import AdminTemporadas from '@/routes/admin/Temporadas';
import AdminAbrirTemporada from '@/routes/admin/AbrirTemporada';
import AdminAuditoria from '@/routes/admin/Auditoria';
import AdminBackups from '@/routes/admin/Backups';
import Comunicados from '@/routes/comunicacoes/Comunicados';
import CalendarioComunicacoes from '@/routes/comunicacoes/Calendario';
import RelatorioAg from '@/routes/financas/RelatorioAg';
import PedidoRgpd from '@/routes/privacidade/PedidoRgpd';
import ExportacaoRgpd from '@/routes/privacidade/ExportacaoRgpd';
import SupervisaoMenor from '@/routes/privacidade/SupervisaoMenor';
import InscricoesFederativo from '@/routes/federativo/Inscricoes';
import ExportPortalAfPorto from '@/routes/federativo/ExportPortal';
import ConfigInstancia from '@/routes/admin/ConfigInstancia';
import ConfigFuncionalidades from '@/routes/admin/ConfigFuncionalidades';
import ConfigBar from '@/routes/admin/ConfigBar';
import CatalogosTatica from '@/routes/admin/CatalogosTatica';
import Esquemas from '@/routes/tatica/Esquemas';
import EditorEsquema from '@/routes/tatica/EditorEsquema';
import DetalheEsquema from '@/routes/tatica/DetalheEsquema';
import Exercicios from '@/routes/tatica/Exercicios';
import EditorExercicio from '@/routes/tatica/EditorExercicio';
import AnexarExercicios from '@/routes/campo/AnexarExercicios';
import BarSessoes from '@/routes/bar/Sessoes';
import BarSessaoActiva from '@/routes/bar/SessaoActiva';
import BarMbway from '@/routes/bar/Mbway';
import BarFecharSessao from '@/routes/bar/FecharSessao';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/entrar/verificar" element={<Verificar />} />

          <Route element={<ProtectedRoute />}>
            {/* Modo jogo — fora do shell admin/mobile */}
            <Route
              path="/campo/eventos/:id/presencas"
              element={<Presencas />}
            />
            <Route
              path="/campo/eventos/:id/confirmacoes"
              element={<Confirmacoes />}
            />

            <Route element={<ShellLayout />}>
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/pagamentos/validar" element={<ValidarPagamentos />} />
              <Route path="/pagamentos/quotas-escalao" element={<QuotasEscalao />} />
              <Route path="/pagamentos" element={<ListarPagamentos />} />
              <Route path="/pagamentos/entregas" element={<EntregasPd />} />
              <Route path="/pd" element={<AreaPd />} />
              <Route path="/pd/registar" element={<RegistarPagamento />} />
              <Route element={<SocioLayout />}>
                <Route path="/socio" element={<SocioDashboard />} />
                <Route path="/socio/movimentos" element={<SocioMovimentos />} />
                <Route path="/socio/pagar" element={<SocioPagar />} />
              </Route>
              <Route path="/campo/eventos" element={<Eventos />} />
              <Route path="/campo/eventos/:id" element={<DetalheEvento />} />
              <Route path="/campo/eventos/:id/boleias" element={<Boleias />} />
              <Route
                path="/campo/eventos/:id/convocatoria"
                element={<Convocatoria />}
              />
              <Route path="/campo/formacao" element={<Formacao />} />
              <Route
                path="/admin/temporadas/transicoes"
                element={<Transicoes />}
              />
              <Route path="/organizacao/papeis" element={<OrgPapeis />} />
              <Route path="/organizacao/atribuicoes" element={<OrgAtribuicoes />} />
              <Route
                path="/organizacao/atribuicoes/nova"
                element={<OrgNovaAtribuicao />}
              />
              <Route path="/organizacao/delegacoes" element={<OrgDelegacoes />} />
              <Route path="/organizacao/visao-global" element={<OrgVisaoGlobal />} />
              <Route path="/organizacao/operadores-bar" element={<OrgOperadoresBar />} />
              <Route path="/admin/temporadas" element={<AdminTemporadas />} />
              <Route path="/admin/temporadas/abrir" element={<AdminAbrirTemporada />} />
              <Route path="/admin/auditoria" element={<AdminAuditoria />} />
              <Route path="/admin/backups" element={<AdminBackups />} />
              <Route path="/comunicacoes" element={<Comunicados />} />
              <Route path="/comunicacoes/calendario" element={<CalendarioComunicacoes />} />
              <Route path="/admin/instancia" element={<ConfigInstancia />} />
              <Route path="/admin/funcionalidades" element={<ConfigFuncionalidades />} />
              <Route path="/admin/bar/config" element={<ConfigBar />} />
              <Route path="/admin/catalogos/tatica" element={<CatalogosTatica />} />
              <Route path="/tatica/esquemas" element={<Esquemas />} />
              <Route path="/tatica/esquemas/:id" element={<DetalheEsquema />} />
              <Route path="/tatica/esquemas/:id/editar" element={<EditorEsquema />} />
              <Route path="/tatica/exercicios" element={<Exercicios />} />
              <Route path="/tatica/exercicios/:id/editar" element={<EditorExercicio />} />
              <Route
                path="/campo/eventos/:id/exercicios"
                element={<AnexarExercicios />}
              />
              <Route path="/financas/contas" element={<FinContas />} />
              <Route path="/financas/contas/:id" element={<FinContaDetalhe />} />
              <Route path="/financas/lancamentos" element={<FinLancamentos />} />
              <Route
                path="/financas/lancamentos/:id/validar"
                element={<FinValidarLancamento />}
              />
              <Route path="/financas/conciliacao" element={<FinConciliacao />} />
              <Route path="/financas/conciliacao/:id" element={<FinReconciliar />} />
              <Route path="/financas/exportacoes/toc" element={<FinExportarToc />} />
              <Route path="/financas/devedores/lembretes" element={<FinLembretes />} />
              <Route path="/financas/relatorios/ag" element={<RelatorioAg />} />
              <Route path="/bar/sessoes" element={<BarSessoes />} />
              <Route path="/bar/sessoes/:id" element={<BarSessaoActiva />} />
              <Route path="/bar/sessoes/:id/mbway" element={<BarMbway />} />
              <Route path="/bar/sessoes/:id/fechar" element={<BarFecharSessao />} />
              <Route path="/privacidade/pedido" element={<PedidoRgpd />} />
              <Route path="/privacidade/supervisao" element={<SupervisaoMenor />} />
              <Route path="/privacidade/exportacoes/:id" element={<ExportacaoRgpd />} />
              <Route path="/federativo/inscricoes" element={<InscricoesFederativo />} />
              <Route
                path="/federativo/exportacoes/portal"
                element={<ExportPortalAfPorto />}
              />
              <Route path="/erro/acesso" element={<ErroAcesso />} />
              <Route path="/erro/funcionalidade" element={<ErroFuncionalidade />} />
              <Route path="/erro/indisponivel" element={<ErroIndisponivel />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
