import React from "react";
import { Icon } from "./Icons.jsx";
import { articleHref, groupHref } from "./library-routes.js";
import { specialtiesGroup, traitsGroup, traitCost } from "./vampire-options.js";
import "./vampire.css";

const choices = [
  [specialtiesGroup, "Exemplos por Habilidade e bônus nos testes"],
  [traitsGroup, "Antecedentes, Qualidades e Defeitos por custo"],
];
const indexLink = (group) => groupHref("vampiro", "mechanics", group);
const fieldLink = (id) => "#/sistema/vampiro/ficha/campo/" + id;

export function VampireTopics() {
  return (
    <section className="wiki-directory" aria-label="Opções de personagem">
      <h2>Opções de personagem</h2>
      <nav className="topic-summary">
        {choices.map(([name, description]) => (
          <a href={indexLink(name)} key={name}>
            <strong>{name} →</strong>
            <span>{description}</span>
          </a>
        ))}
      </nav>
    </section>
  );
}

export function VampireIndex({ group, sections, query, onQuery }) {
  const rule = sections.find(
    (s) => s.group === group && !s.skillId && !s.traits,
  );
  return (
    <div className="v5-index">
      <p>
        {group === specialtiesGroup
          ? "Uma especialização aplicável concede +1 dado. Use apenas uma por teste."
          : "Na criação básica, distribua 7 pontos de Vantagens e registre pelo menos 2 pontos de Defeitos."}{" "}
        <a href={articleHref("vampiro", rule)}>Ler a regra do livro básico →</a>
      </p>
      <p>
        As sugestões de Westhaven vêm de uma compilação de fã. Combine as opções
        com a mesa.
      </p>
      <input
        type="search"
        aria-label={"Buscar em " + group}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder={
          group === specialtiesGroup
            ? "Buscar Habilidade ou especialização…"
            : "Buscar nome, tipo ou clã…"
        }
      />
    </div>
  );
}

export function VampireArticle({ article }) {
  const { group, specialties, traits, skillId } = article;
  if (group !== specialtiesGroup && group !== traitsGroup) return null;
  const skill = group === specialtiesGroup;
  return (
    <section className="v5-options">
      {specialties && (
        <ul className="v5-examples" aria-label="Exemplos de especialização">
          {specialties.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {traits && (
        <ul className="v5-costs" aria-label="Opções e custos">
          {traits.map(({ name, kind, clan, page, cost }) => (
            <li key={name + kind + page}>
              <span>
                <strong>{name}</strong>
                <small>
                  {kind}
                  {clan && " · " + clan}
                </small>
              </span>
              <span>{traitCost({ cost })}</span>
              <a
                href={"#/sistema/vampiro/documentos/westhaven/" + page}
                aria-label={name + " em Westhaven, página " + page}
              >
                p. {page} <Icon name="external" size={13} />
              </a>
            </li>
          ))}
        </ul>
      )}
      <nav>
        <a href={indexLink(group)}>
          Ver {skill ? "todas as Habilidades" : "todas as categorias"} →
        </a>
        <a
          href={fieldLink(
            skill
              ? "especializacao-" +
                  (skillId || "habilidades-fisicas-armas-brancas")
              : "traco-1-nome",
          )}
        >
          Abrir na ficha →
        </a>
      </nav>
    </section>
  );
}
