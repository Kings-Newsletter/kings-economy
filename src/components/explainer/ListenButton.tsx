import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, Square } from 'lucide-react';
import type { Explainer } from '../../data/explainers';

/** O texto lido, na ordem da página (sem o teste). */
const script = (e: Explainer): string[] => [
  e.title + '.',
  `Em uma frase: ${e.oneLiner}`,
  `${e.analogy.title}.`,
  ...e.analogy.paragraphs,
  'Como funciona.',
  ...e.howItWorks,
  'O que muda pra você.',
  ...e.forYou.map((f) => `${f.title}. ${f.text}`),
  `Mito: ${e.myth.myth}`,
  `Fato: ${e.myth.fact}`,
];

/** Escolhe uma voz em português do Brasil, se o aparelho tiver. */
const ptVoice = () => {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'pt-BR' && /google|natural|online/i.test(v.name)) ??
    voices.find((v) => v.lang === 'pt-BR') ??
    voices.find((v) => v.lang.startsWith('pt')) ??
    null
  );
};

/**
 * Leitura em voz alta do explicador, com a voz do próprio aparelho (Web Speech API).
 * Sem custo e sem arquivo de áudio; a qualidade depende do sistema do leitor.
 */
export const ListenButton: React.FC<{ explainer: Explainer }> = ({ explainer }) => {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const queue = useRef<string[]>([]);
  const stopped = useRef(false);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!supported) return null;

  const speakNext = () => {
    const text = queue.current.shift();
    if (!text || stopped.current) {
      setState('idle');
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    const voice = ptVoice();
    if (voice) u.voice = voice;
    u.lang = 'pt-BR';
    u.rate = 1;
    u.onend = speakNext;
    u.onerror = () => setState('idle');
    window.speechSynthesis.speak(u);
  };

  const start = () => {
    window.speechSynthesis.cancel();
    stopped.current = false;
    // Um trecho por vez: alguns navegadores cortam falas longas.
    queue.current = script(explainer);
    setState('playing');
    speakNext();
  };

  const stop = () => {
    stopped.current = true;
    queue.current = [];
    window.speechSynthesis.cancel();
    setState('idle');
  };

  return (
    <div className="listen" role="group" aria-label="Ouvir o explicador">
      {state === 'idle' && (
        <button type="button" className="button button-small" onClick={start}>
          <Headphones aria-hidden="true" size={16} /> Ouvir o explicador
        </button>
      )}
      {state === 'playing' && (
        <button
          type="button"
          className="button button-small"
          onClick={() => {
            window.speechSynthesis.pause();
            setState('paused');
          }}
        >
          <Pause aria-hidden="true" size={16} /> Pausar
        </button>
      )}
      {state === 'paused' && (
        <button
          type="button"
          className="button button-small"
          onClick={() => {
            window.speechSynthesis.resume();
            setState('playing');
          }}
        >
          <Play aria-hidden="true" size={16} /> Continuar
        </button>
      )}
      {state !== 'idle' && (
        <button type="button" className="button button-small" onClick={stop}>
          <Square aria-hidden="true" size={14} /> Parar
        </button>
      )}
      <small>Voz do seu aparelho · cerca de {explainer.readingMinutes} min</small>
    </div>
  );
};
