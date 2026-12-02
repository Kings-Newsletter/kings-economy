import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { search, SUGGESTIONS, type ResultKind, type SearchResult } from '../../lib/search';

const KIND_ORDER: ResultKind[] = ['Explicador', 'Glossário', 'Página', 'Lição', 'Indicador'];
const KIND_LABEL: Record<ResultKind, string> = {
  Explicador: 'Explicadores',
  Glossário: 'Glossário',
  Página: 'Páginas e ferramentas',
  Lição: 'Trilha "Economia do zero"',
  Indicador: 'Indicadores',
};

/** Fecha primeiro e só depois navega: link seguido de dentro de um <dialog> fechando não rola até a âncora. */
const go = (href: string) => {
  if (!href.startsWith('#')) {
    window.location.href = href;
    return;
  }
  if (window.location.hash === href) document.getElementById(href.slice(1))?.scrollIntoView();
  else window.location.hash = href;
};

/**
 * Busca do site, aberta pelo ícone de lupa, pela tecla "/" ou por Ctrl+K (⌘K).
 * Usa o <dialog> nativo: prende o foco, deixa o resto da página inerte e fecha com Esc.
 */
export const SearchDialog: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const results = useMemo(() => search(query), [query]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onCloseEvent = () => onClose();
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener('close', onCloseEvent);
    d.addEventListener('click', onClick);
    return () => {
      d.removeEventListener('close', onCloseEvent);
      d.removeEventListener('click', onClick);
    };
  }, [onClose]);

  const pick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    ref.current?.close();
    setQuery('');
    setTimeout(() => go(href), 0);
  };

  // Grupos na ordem do resultado mais relevante de cada um: buscar "CDI" mostra o glossário antes.
  const grouped = Array.from(new Set(results.map((r) => r.kind)))
    .sort((a, b) => results.findIndex((r) => r.kind === a) - results.findIndex((r) => r.kind === b) || KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b))
    .map((kind) => ({ kind, items: results.filter((r) => r.kind === kind) }));

  const renderItem = (r: SearchResult) => (
    <li key={`${r.kind}-${r.href}-${r.title}`}>
      <a className="search-result" href={r.href} onClick={(e) => pick(e, r.href)}>
        <span className="search-result-body">
          <strong>{r.title}</strong>
          {r.text && <span>{r.text}</span>}
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </a>
    </li>
  );

  return (
    <dialog ref={ref} id="busca" className="search-dialog" aria-label="Buscar no King's Economy">
      <div className="search-panel">
        <form
          className="search-bar"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const first = grouped[0]?.items[0];
            if (first) {
              ref.current?.close();
              setQuery('');
              setTimeout(() => go(first.href), 0);
            }
          }}
        >
          <Search aria-hidden="true" size={20} />
          <label htmlFor="busca-campo" className="sr-only">
            Buscar
          </label>
          <input
            ref={inputRef}
            id="busca-campo"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Buscar Selic, inflação, CDI…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="appbar-button" onClick={() => ref.current?.close()} aria-label="Fechar busca">
            <X aria-hidden="true" size={20} />
          </button>
        </form>

        <div className="search-body">
          <p className="sr-only" aria-live="polite">
            {query.trim()
              ? results.length === 1
                ? '1 resultado'
                : `${results.length} resultados`
              : ''}
          </p>

          {!query.trim() ? (
            <div className="search-empty">
              <p>Buscas comuns</p>
              <div className="chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => setQuery(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="search-empty">
              <p>
                Nada encontrado para <strong>"{query.trim()}"</strong>. Tente uma palavra mais curta, como "juros" ou
                "preços".
              </p>
            </div>
          ) : (
            grouped.map((g) => (
              <section key={g.kind} className="search-group" aria-label={KIND_LABEL[g.kind]}>
                <h2>{KIND_LABEL[g.kind]}</h2>
                <ul>{g.items.map(renderItem)}</ul>
              </section>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
};
