import React from "react";
import { Icon } from "./Icons.jsx";
import { articleHref } from "./library-routes.js";
import { backgroundRule } from "./backgrounds.js";
import "./backgrounds.css";

export function BackgroundDirectory({ system, items, query, onQuery }) {
  const rule = backgroundRule(system);
  return (
    <section
      className="background-directory"
      aria-label="Lista de antecedentes"
    >
      <div className="background-tools">
        <label>
          <Icon name="search" size={17} />
          <input
            type="search"
            aria-label="Buscar antecedente pelo nome"
            placeholder="Buscar pelo nome"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </label>
        <span role="status">
          {items.length === 1
            ? "1 antecedente"
            : items.length + " antecedentes"}
        </span>
      </div>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <a href={articleHref(system.id, item)}>
                {item.title}
                <Icon name="chevron" size={16} />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          Nenhum antecedente encontrado.{" "}
          <button className="text-button" onClick={() => onQuery("")}>
            Limpar busca
          </button>
        </p>
      )}
      {rule && (
        <a className="text-button" href={articleHref(system.id, rule)}>
          <Icon name="book" size={16} /> {rule.title} →
        </a>
      )}
    </section>
  );
}
