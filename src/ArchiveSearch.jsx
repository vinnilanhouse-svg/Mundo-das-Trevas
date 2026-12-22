import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { queryArchive } from "./archive-search.js";
import { useSearchIndex } from "./archive-data.js";
import { searchHref } from "./search-routes.js";

const suggestions = ["Disciplinas", "Força de Vontade", "Esferas", "Arcanoi"];

export function ArchiveSearch({ systems, systemId, route, featured = false }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const input = useRef(null);
  const links = useRef([]);
  const id = useId();
  const system = systems.find((item) => item.id === systemId);
  const scope = system
    ? `${system.name} ${system.editionLabel}`
    : "Todos os sistemas";
  const state = useSearchIndex(Boolean(query.trim()), system?.id || null);
  const { items: results, total } = useMemo(
    () => queryArchive(state.index, query, { systemId: system?.id, limit: 5 }),
    [state.index, query, system?.id],
  );
  const suggest = featured && !query.trim();
  const visible = open && (suggest || Boolean(query.trim()));

  useEffect(() => {
    setOpen(false);
    setQuery("");
  }, [route]);
  useEffect(() => {
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    const shortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
        input.current?.scrollIntoView({ block: "center" });
        setOpen(true);
      }
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);

  function close() {
    input.current?.focus();
    setOpen(false);
  }
  function inputKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const position =
        event.key === "ArrowDown"
          ? 0
          : (suggest ? suggestions : results).length - 1;
      requestAnimationFrame(() => links.current[position]?.focus());
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (query.trim()) {
        setOpen(false);
        location.hash = searchHref(query, { systemId: system?.id });
      }
    }
  }
  function resultKey(event, position, count = results.length) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      links.current[(position + 1) % count]?.focus();
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (position === 0) input.current?.focus();
      else links.current[position - 1]?.focus();
    }
  }

  return (
    <div
      className="portal-search archive-search"
      ref={root}
      role="search"
      aria-label="Pesquisa de conteúdo"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <circle cx="10.5" cy="10.5" r="7.5" />
        <path d="m16 16 5 5" />
      </svg>
      <input
        ref={input}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={inputKey}
        autoComplete="off"
        spellCheck={false}
        maxLength={200}
        placeholder={
          system
            ? `Buscar em ${system.name}…`
            : featured
              ? "Buscar regras, poderes, clãs…"
              : "Buscar no acervo…"
        }
        aria-label={system ? `Buscar em ${scope}` : "Buscar no acervo"}
        aria-describedby={`${id}-scope`}
        aria-controls={visible ? `${id}-results` : undefined}
      />
      <span className="archive-search-sr" id={`${id}-scope`}>
        Pesquisa em {scope}. Até cinco resultados. Use as setas para navegar,
        Enter para ver todos e Escape para fechar.
      </span>
      {query ? (
        <button
          className="archive-search-clear"
          aria-label="Limpar busca"
          onClick={() => {
            setQuery("");
            input.current?.focus();
          }}
        >
          ×
        </button>
      ) : (
        <kbd>Ctrl K</kbd>
      )}
      {visible && suggest && (
        <nav
          className="archive-search-panel quick-suggestions"
          aria-label="Sugestões de busca"
          id={`${id}-results`}
        >
          <strong>Sugestões de busca</strong>
          {suggestions.map((term, position) => (
            <a
              href={searchHref(term)}
              key={term}
              ref={(node) => {
                links.current[position] = node;
              }}
              onKeyDown={(event) =>
                resultKey(event, position, suggestions.length)
              }
            >
              {term}
            </a>
          ))}
        </nav>
      )}
      {visible && !suggest && (
        <div className="archive-search-panel" id={`${id}-results`}>
          <div className="archive-search-heading">
            <span>Resultados mais relevantes</span>
            <strong>{scope}</strong>
          </div>
          <p className="archive-search-count" role="status">
            {state.loading
              ? "Buscando no acervo…"
              : state.error
                ? state.error
                : results.length
                  ? `${results.length} de ${total} ${total === 1 ? "resultado" : "resultados"}`
                  : `Nenhum resultado para “${query}”.`}
          </p>
          {results.length ? (
            <nav aria-label="Resultados da busca">
              <ol>
                {results.map((result, position) => (
                  <li key={result.id}>
                    <a
                      className="archive-search-result"
                      href={result.href}
                      ref={(node) => {
                        links.current[position] = node;
                      }}
                      onKeyDown={(event) => resultKey(event, position)}
                      onClick={() => setOpen(false)}
                    >
                      <span className="archive-search-meta">
                        <span
                          className="archive-search-system"
                          data-system={result.systemId}
                        >
                          {result.systemName}
                        </span>
                        <span>
                          {result.kind === "group" ? "Índice · " : ""}
                          {result.category}
                          {result.group && result.group !== result.title
                            ? ` · ${result.group}`
                            : ""}
                        </span>
                      </span>
                      <strong>{result.title}</strong>
                      <span className="archive-search-excerpt">
                        {result.excerpt.slice(0, 155)}
                        {result.excerpt.length > 155 ? "…" : ""}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : !state.loading && !state.error ? (
            <p className="archive-search-empty">
              Tente outro termo
              {system
                ? " ou volte à home para pesquisar nos outros sistemas"
                : " ou uma expressão mais curta"}
              .
            </p>
          ) : null}
          {state.error && (
            <button className="text-button" onClick={state.retry}>
              Tentar novamente
            </button>
          )}
          <a
            className="archive-search-all"
            href={searchHref(query, { systemId: system?.id })}
            onClick={() => setOpen(false)}
          >
            Ver todos os resultados →
          </a>
          <div className="archive-search-help">
            ↑ ↓ navegar <span>Enter buscar</span>
            <button onClick={close}>
              Fechar <kbd>Esc</kbd>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
