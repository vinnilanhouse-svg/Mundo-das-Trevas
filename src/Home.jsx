import React from "react";
import { ArchiveSearch } from "./ArchiveSearch.jsx";
import { catalog } from "./archive-data.js";
import { Icon, Sigil } from "./Icons.jsx";
import { RecentSection, usePersonalArchive } from "./PersonalArchive.jsx";
import { systemReference } from "./personal-archive.js";

const areas = [
  ["lore", "Lore"],
  ["mecanica", "Mecânica"],
  ["ficha", "Ficha"],
];
const editions = [
  "Todas as edições",
  ...new Set(catalog.flatMap((s) => s.editions)),
];

function SystemCard({ system, favorite, toggle }) {
  const base = `#/sistema/${system.id}`;
  return (
    <article className={`system-card ${system.kind}`}>
      <a className="card-link" href={base}>
        <img
          className="portal-card-image"
          src={`/images/portals/${system.id}.webp`}
          alt=""
          width="840"
          height="1260"
          decoding="async"
        />
        <span className="portal-edition">{system.editionLabel}</span>
        <div className="portal-card-content">
          <div className="sigil-rule">
            <Sigil kind={system.kind} />
          </div>
          <h3>{system.name}</h3>
          <span className="portal-subtitle">{system.subtitle}</span>
        </div>
        <p>{system.description}</p>
      </a>
      <button
        className={`favorite-button icon-button ${favorite ? "is-favorite" : ""}`}
        onClick={() => toggle(systemReference(system))}
        aria-pressed={favorite}
        aria-label={`${favorite ? "Remover" : "Adicionar"} ${system.name} ${favorite ? "dos" : "aos"} favoritos`}
      >
        <Icon name="star" size={18} />
      </button>
      <nav className="card-areas" aria-label={`Áreas de ${system.name}`}>
        {areas.map(([slug, label]) => (
          <a
            key={slug}
            href={`${base}/${slug}`}
            aria-label={`${label} de ${system.name}`}
          >
            {label}
          </a>
        ))}
      </nav>
    </article>
  );
}

export function Home({ route, edition, setEdition, layout, setLayout }) {
  const { library, toggle, recent } = usePersonalArchive();
  const filtered = catalog.filter(
    (system) => edition === editions[0] || system.editions.includes(edition),
  );
  return (
    <>
      <section className="archive-intro">
        <img
          src="/images/portals/noite.webp"
          fetchPriority="high"
          alt=""
          width="2172"
          height="724"
        />
        <div className="intro-copy">
          <div className="intro-label">Acervo de RPG</div>
          <h1>Mundo das Trevas</h1>
          <p>Explore histórias, regras e poderes para suas crônicas.</p>
          <ArchiveSearch systems={catalog} route={route} featured />
        </div>
      </section>
      <section className="system-collection" aria-labelledby="systems-heading">
        <div className="system-toolbar">
          <h2 id="systems-heading">
            <Icon name="compass" size={30} /> Sistemas
          </h2>
          <span className="archive-search-sr" role="status">
            {filtered.length} sistemas encontrados
          </span>
          <span className="toolbar-rule" />
          <label className="system-edition">
            <Icon name="filter" size={18} />
            <select
              aria-label="Filtrar por edição"
              value={edition}
              onChange={(event) => setEdition(event.target.value)}
            >
              {editions.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
            <Icon name="chevron" size={15} />
          </label>
          <div
            className="layout-switch"
            role="group"
            aria-label="Visualização dos sistemas"
          >
            {["grid", "list"].map((style) => (
              <button
                key={style}
                aria-pressed={style === layout}
                aria-label={
                  style === "grid" ? "Exibir em grade" : "Exibir em lista"
                }
                onClick={() => setLayout(style)}
              >
                <Icon name={style} size={18} />
              </button>
            ))}
          </div>
        </div>
        <div className={`systems systems-${layout}`}>
          {filtered.map((system) => (
            <SystemCard
              key={system.id}
              system={system}
              toggle={toggle}
              favorite={library.items.some(
                (item) => item.kind === "system" && item.systemId === system.id,
              )}
            />
          ))}
        </div>
      </section>
      {recent.length > 0 && <RecentSection />}
    </>
  );
}
