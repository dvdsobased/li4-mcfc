import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { orgAtribuicaoCreate } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';

/** UI-ORG-03 */
export default function NovaAtribuicao() {
  const navigate = useNavigate();
  const [erro, setErro] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [papelSlug, setPapelSlug] = useState('treinador');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    const ctx = readContexto();
    const hoje = new Date().toISOString().slice(0, 10);
    try {
      await orgAtribuicaoCreate({
        utilizador_id: email,
        papel_slug: papelSlug,
        temporada_id: ctx?.temporada_id,
        data_inicio: hoje,
      });
      navigate('/organizacao/atribuicoes');
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao criar atribuição.');
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader eyebrow="UI-ORG-03" title="Nova atribuição" />
      <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <div>
          <Label htmlFor="utilizador">ID utilizador (UUID)</Label>
          <Input
            id="utilizador"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            required
            data-testid="atrib-utilizador-id"
          />
        </div>
        <div>
          <Label htmlFor="papel">Papel (slug)</Label>
          <Input
            id="papel"
            value={papelSlug}
            onChange={(ev) => setPapelSlug(ev.target.value)}
            required
            data-testid="atrib-papel-slug"
          />
        </div>
        {erro && <p className="text-sm text-state-error" role="alert">{erro}</p>}
        <Button type="submit">Guardar</Button>
      </form>
    </div>
  );
}
