import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ContextSelectorModal } from '@/features/auth/ContextSelectorModal';
import { useAuth } from '@/features/auth/AuthProvider';
import { authSessaoMenuGet } from '@/features/shell/api';
import { MobileNavDrawer } from '@/components/shell/MobileNavDrawer';
import { AdminDesktop } from '@/layouts/AdminDesktop';
import { OperationMobile } from '@/layouts/OperationMobile';
import { filterNavByCapabilities, preferMobileShell } from '@/lib/nav-mestre';
import { readContexto } from '@/lib/auth-storage';

/** Layout transversal com `<Outlet/>` — UI-SHL-01/02. */
export function ShellLayout() {
  const { sessao, needsContexto, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [grupos, setGrupos] = useState(() =>
    filterNavByCapabilities(sessao?.capabilities ?? []),
  );

  const mobile = useMemo(
    () => preferMobileShell(sessao?.capabilities ?? []),
    [sessao?.capabilities],
  );

  useEffect(() => {
    if (!sessao) {
      return;
    }
    let cancelled = false;
    void authSessaoMenuGet()
      .then((res) => {
        if (!cancelled) {
          setGrupos(res.dados.grupos);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGrupos(filterNavByCapabilities(sessao.capabilities));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [sessao]);

  const location = useLocation();
  const isSocioArea = location.pathname.startsWith('/socio');

  if (!sessao) {
    return null;
  }

  const contexto = readContexto() ?? sessao.contexto_activo;
  const content = <Outlet />;

  if (isSocioArea) {
    return (
      <>
        {content}
        {(needsContexto || contextOpen) && (
          <ContextSelectorModal
            open
            forced={needsContexto}
            onOpenChange={(open) => {
              if (!open) {
                setContextOpen(false);
              }
            }}
          />
        )}
      </>
    );
  }

  return (
    <>
      {mobile ? (
        <OperationMobile
          grupos={grupos}
          utilizador={sessao.utilizador}
          contexto={contexto}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenContexto={() => setContextOpen(true)}
          onLogout={logout}
        >
          {content}
        </OperationMobile>
      ) : (
        <AdminDesktop
          grupos={grupos}
          utilizador={sessao.utilizador}
          contexto={contexto}
          onOpenContexto={() => setContextOpen(true)}
          onLogout={logout}
        >
          {content}
        </AdminDesktop>
      )}
      <MobileNavDrawer open={menuOpen} onOpenChange={setMenuOpen} grupos={grupos} />
      {(needsContexto || contextOpen) && (
        <ContextSelectorModal
          open
          forced={needsContexto}
          onOpenChange={(open) => {
            if (!open) {
              setContextOpen(false);
            }
          }}
        />
      )}
    </>
  );
}
