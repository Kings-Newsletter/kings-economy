import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import { shareCard, type ShareCardContent } from '../../lib/shareCard';

/** Gera o cartão do resultado e abre o compartilhamento do aparelho (ou baixa a imagem). */
export const ShareButton: React.FC<{ card: ShareCardContent; label?: string }> = ({ card, label = 'Compartilhar resultado' }) => {
  const [status, setStatus] = useState<'idle' | 'busy' | 'downloaded' | 'error'>('idle');
  return (
    <>
      <button
        type="button"
        className="button button-small"
        disabled={status === 'busy'}
        onClick={async () => {
          setStatus('busy');
          try {
            const r = await shareCard(card);
            setStatus(r === 'downloaded' ? 'downloaded' : 'idle');
          } catch {
            setStatus('error');
          }
        }}
      >
        <Share2 aria-hidden="true" size={16} /> {status === 'busy' ? 'Gerando imagem…' : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === 'downloaded' ? 'Imagem baixada.' : status === 'error' ? 'Não foi possível gerar a imagem.' : ''}
      </span>
      {status === 'downloaded' && <span className="share-note">Imagem baixada. Agora é só postar.</span>}
      {status === 'error' && <span className="share-note">Não deu para gerar a imagem neste navegador.</span>}
    </>
  );
};
