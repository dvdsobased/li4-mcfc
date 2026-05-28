import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MailCheck, Clock } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Auth } from '@/layouts/Auth';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthProvider';

/** UI-AUT-02 — Verificar magic link. */
export default function Verificar() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const email = params.get('email') ?? '';
  const token = params.get('token');
  const [estado, setEstado] = useState<'aguardar' | 'a_verificar' | 'erro'>(
    token ? 'a_verificar' : 'aguardar',
  );
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const tentativaRef = useRef(false);

  useEffect(() => {
    if (!token || tentativaRef.current) {
      return;
    }
    tentativaRef.current = true;
    setEstado('a_verificar');
    void (async () => {
      try {
        await loginWithToken(email, token);
        navigate('/inicio', { replace: true });
      } catch (e) {
        setEstado('erro');
        setMensagemErro(
          e instanceof Error ? e.message : 'Token inválido ou expirado.',
        );
      }
    })();
  }, [token, email, loginWithToken, navigate]);

  return (
    <Auth>
      <div className="space-y-7">
        <header className="space-y-2">
          <span className="text-stamp text-mcfc-blue-bright">UI-AUT-02</span>
          <div className="size-12 rounded-full bg-mcfc-green-soft text-mcfc-green-deep flex items-center justify-center">
            <MailCheck className="size-6" />
          </div>
          <h1 className="leading-tight">
            {estado === 'a_verificar' ? 'A confirmar acesso…' : 'Verifique o seu email.'}
          </h1>
          <p className="text-ink-muted text-sm leading-relaxed">
            {email ? (
              <>
                Link enviado para{' '}
                <strong className="text-ink-strong">{email}</strong>. Em demonstração,
                a verificação pode ser automática.
              </>
            ) : (
              'Aguarde o link de acesso ou utilize o fluxo de demonstração.'
            )}
          </p>
        </header>

        {estado === 'erro' && mensagemErro && (
          <p className="text-sm text-state-error" role="alert">
            {mensagemErro}
          </p>
        )}

        <div className="rounded-lg border border-line-soft bg-mcfc-blue-tint/30 p-4 space-y-3">
          <Linha
            icon={<Clock className="text-mcfc-blue-bright" />}
            titulo="Link expira em 15 minutos"
            descricao="Por motivos de segurança, o link só é válido durante esse tempo."
          />
          <Linha
            icon={<CheckCircle2 className="text-mcfc-green" />}
            titulo="Sessão activa após entrar"
            descricao="Pode fechar o navegador e voltar — enquanto a sessão for válida."
          />
        </div>

        {token && estado === 'aguardar' && (
          <Button
            className="w-full"
            size="lg"
            onClick={() => {
              tentativaRef.current = false;
              setEstado('a_verificar');
            }}
          >
            Continuar (demo)
          </Button>
        )}

        <Button asChild variant="outline" className="w-full">
          <Link to="/entrar">Usar outro email →</Link>
        </Button>
      </div>
    </Auth>
  );
}

function Linha({
  icon,
  titulo,
  descricao,
}: {
  icon: React.ReactNode;
  titulo: string;
  descricao: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="[&_svg]:size-4 shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1">
        <div className="text-sm font-semibold text-ink-strong">{titulo}</div>
        <div className="text-xs text-ink-muted">{descricao}</div>
      </div>
    </div>
  );
}
