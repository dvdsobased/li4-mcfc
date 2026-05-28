import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  authContextoActivoPut,
  authMagicLinkVerificar,
  authSessaoGet,
} from '@/features/auth/api';
import { ApiClientError } from '@/lib/api-client';
import {
  clearAuthStorage,
  readAccessToken,
  readContexto,
  writeAccessToken,
  writeContexto,
} from '@/lib/auth-storage';
import { hasContextoCompleto } from '@/lib/mcfc-contexto';
import type { McfcContexto, SessaoDados } from '@/types/api';

type AuthState = {
  loading: boolean;
  token: string | null;
  sessao: SessaoDados | null;
  needsContexto: boolean;
};

type AuthContextValue = AuthState & {
  loginWithToken: (email: string, magicLinkToken: string) => Promise<void>;
  confirmContexto: (contexto: McfcContexto) => Promise<void>;
  logout: () => void;
  refreshSessao: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function applySession(
  accessToken: string,
  dados: SessaoDados,
): { sessao: SessaoDados; needsContexto: boolean } {
  writeAccessToken(accessToken);
  // Contexto no cliente só após UI-SHL-03 (backend pode devolver temporada por defeito).
  return {
    sessao: dados,
    needsContexto: !hasContextoCompleto(readContexto()),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>({
    loading: true,
    token: null,
    sessao: null,
    needsContexto: false,
  });

  const refreshSessao = useCallback(async () => {
    const token = readAccessToken();
    const contexto = readContexto();
    if (!token) {
      setState({
        loading: false,
        token: null,
        sessao: null,
        needsContexto: false,
      });
      return;
    }

    try {
      const res = await authSessaoGet(token, contexto ?? {});
      setState({
        loading: false,
        token,
        sessao: res.dados,
        needsContexto: !hasContextoCompleto(readContexto()),
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        clearAuthStorage();
        setState({
          loading: false,
          token: null,
          sessao: null,
          needsContexto: false,
        });
        navigate('/entrar', { replace: true });
        return;
      }
      setState({
        loading: false,
        token,
        sessao: null,
        needsContexto: !hasContextoCompleto(readContexto()),
      });
    }
  }, [navigate]);

  useEffect(() => {
    void refreshSessao();
  }, [refreshSessao]);

  const loginWithToken = useCallback(async (_email: string, magicLinkToken: string) => {
    const res = await authMagicLinkVerificar(magicLinkToken);
    const accessToken = res.dados.access_token;
    if (!accessToken) {
      throw new Error('Resposta sem access_token.');
    }
    const next = applySession(accessToken, res.dados);
    setState({
      loading: false,
      token: accessToken,
      sessao: next.sessao,
      needsContexto: next.needsContexto,
    });
  }, []);

  const confirmContexto = useCallback(async (contexto: McfcContexto) => {
    const token = readAccessToken();
    if (!token) {
      throw new Error('Sem sessão activa.');
    }
    await authContextoActivoPut(token, contexto);
    writeContexto(contexto);
    const res = await authSessaoGet(token, contexto);
    setState({
      loading: false,
      token,
      sessao: res.dados,
      needsContexto: false,
    });
  }, []);

  const logout = useCallback(() => {
    clearAuthStorage();
    setState({
      loading: false,
      token: null,
      sessao: null,
      needsContexto: false,
    });
    navigate('/entrar', { replace: true });
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      loginWithToken,
      confirmContexto,
      logout,
      refreshSessao,
    }),
    [state, loginWithToken, confirmContexto, logout, refreshSessao],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return ctx;
}
