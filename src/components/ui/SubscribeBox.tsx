import React, { useState } from 'react';
import { Mail, Send } from 'lucide-react';

/**
 * Inscrição na King's Newsletter dentro do King's Economy.
 * Usa a mesma rota da newsletter (/api/subscribe): o site roda sob kingsnewsletter.com/economy,
 * então a chamada é do mesmo domínio. A newsletter manda o e-mail de confirmação (dupla
 * confirmação) e responde sempre com a mesma mensagem, sem revelar se o e-mail já estava inscrito.
 */
export const SubscribeBox: React.FC = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ status: 'idle' | 'sending' | 'ok' | 'error'; message: string }>({
    status: 'idle',
    message: '',
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ status: 'sending', message: '' });
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const body = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (res.ok) {
        setState({ status: 'ok', message: body.message ?? 'Pronto! Confira seu e-mail para confirmar a inscrição.' });
        setEmail('');
      } else if (res.status === 404 || res.status === 405 || res.status === 501) {
        // Fora de kingsnewsletter.com (pré-visualização, desenvolvimento) a rota não existe.
        setState({ status: 'error', message: 'A inscrição funciona em kingsnewsletter.com. Abra o site por lá para se inscrever.' });
      } else {
        setState({ status: 'error', message: body.error ?? 'Não foi possível concluir agora. Tente de novo em alguns minutos.' });
      }
    } catch {
      setState({ status: 'error', message: 'Sem conexão com o servidor. Tente de novo em alguns minutos.' });
    }
  };

  return (
    <section className="subscribe" aria-labelledby="subscribe-title">
      <div className="subscribe-text">
        <h2 id="subscribe-title">
          <Mail aria-hidden="true" size={22} strokeWidth={1.8} /> A notícia do dia, com contexto
        </h2>
        <p>
          Receba a King&apos;s Newsletter por e-mail: os fatos que importam, explicados. Quando a
          matéria fala de juros, inflação ou dólar, ela traz o link para o explicador.
        </p>
      </div>
      <form className="subscribe-form" onSubmit={submit} noValidate>
        <label htmlFor="subscribe-email" className="sr-only">
          Seu e-mail
        </label>
        <input
          id="subscribe-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="button button-primary" disabled={state.status === 'sending'}>
          <Send aria-hidden="true" size={16} /> {state.status === 'sending' ? 'Enviando…' : 'Inscrever'}
        </button>
        <p className={`subscribe-status is-${state.status}`} role="status" aria-live="polite">
          {state.message}
        </p>
        <p className="subscribe-legal">
          Gratuita. Você confirma pelo e-mail e pode sair quando quiser. Veja a{' '}
          <a href="/privacidade.html">política de privacidade</a> ou{' '}
          <a href="https://kingsnewsletter.com">conheça a newsletter</a>.
        </p>
      </form>
    </section>
  );
};
