import { useState } from 'react';
import { Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Auth } from '@/layouts/Auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { authMagicLinkSolicitar } from '@/features/auth/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-AUT-01 — Entrar com magic link. */
export default function Entrar() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('presidente@mcfc.demo');
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAEnviar(true);
    try {
      const res = await authMagicLinkSolicitar(email.trim());
      const devToken = res.dados?.dev_token;
      const params = new URLSearchParams({ email: email.trim() });
      if (devToken) {
        params.set('token', devToken);
      }
      navigate(`/entrar/verificar?${params.toString()}`);
    } catch (err) {
      setErro(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível enviar o link. Tente novamente.',
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <Auth>
      <div className="space-y-8">
        <header className="space-y-1.5">
          <span className="text-stamp text-mcfc-blue-bright">UI-AUT-01</span>
          <h1 className="leading-tight">Bem-vindo ao MCFC.</h1>
          <p className="text-ink-muted text-sm leading-relaxed">
            Plataforma de gestão do clube — entre com o seu email e receberá um link
            de acesso seguro. Sem palavras-passe.
          </p>
        </header>

        <form className="space-y-5" onSubmit={(e) => void handleSubmit(e)}>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-subtle" />
              <Input
                id="email"
                type="email"
                placeholder="presidente@mcfc.demo"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                className="pl-9 h-11"
                autoComplete="email"
                required
              />
            </div>
          </div>

          {erro && (
            <p className="text-sm text-state-error" role="alert">
              {erro}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={aEnviar}>
            {aEnviar ? 'A enviar…' : 'Enviar link de acesso'}
          </Button>
        </form>

        <Separator />

        <div className="flex gap-3 text-sm text-ink-body">
          <ShieldCheck className="size-5 text-mcfc-green shrink-0 mt-0.5" />
          <p>
            <strong className="text-ink-strong">Privacidade.</strong> Apenas membros
            activos do clube têm acesso.
          </p>
        </div>

        <footer className="pt-4 border-t border-line-soft text-xs text-ink-muted">
          <Link to="/entrar" className="text-mcfc-blue-bright hover:underline">
            Voltar
          </Link>
        </footer>
      </div>
    </Auth>
  );
}
