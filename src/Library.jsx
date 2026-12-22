import React, { useEffect, useState } from "react";
import { BackgroundDirectory } from "./BackgroundDirectory.jsx";
import {
  backgroundGroup,
  backgroundPages,
  backgroundRule,
  listBackgrounds,
} from "./backgrounds.js";
import { optionKeywords } from "./archive-search.js";
import {
  VampireTopics,
  VampireIndex,
  VampireArticle,
} from "./VampireTopics.jsx";
import { specialtiesGroup, traitsGroup } from "./vampire-options.js";
import sources from "./sources.json";
import { DocumentReader, SourceText } from "./Documents.jsx";
import { documents } from "./document-data.js";
import { CharacterSheet } from "./CharacterSheet.jsx";
import { routeGroup, groupHref } from "./library-routes.js";
import { RollText, searchableRules } from "./rolls.jsx";
import { SystemLabel } from "./SystemLabel.jsx";
import { PowerDetails, PowerQuickFacts } from "./PowerDetails.jsx";
import { FavoriteControl, usePersonalArchive } from "./PersonalArchive.jsx";
import { referenceForRoute } from "./personal-archive.js";
import { ExperienceCosts } from "./ExperienceCosts.jsx";
import { wikiDirectories } from "./wiki-navigation.js";

const categories = [
  {
    id: "lore",
    key: "lore",
    name: "Lore",
    description: "Mundo, sociedade, facções e identidades.",
  },
  {
    id: "mecanica",
    key: "mechanics",
    name: "Mecânica",
    description: "Atributos, habilidades, antecedentes, poderes e regras.",
  },
  {
    id: "ficha",
    key: "sheet",
    name: "Ficha",
    description: "Personagens salvos, guia de criação e fichas preenchíveis.",
  },
];
const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function SystemLibrary({ system, route }) {
  const { recordVisit } = usePersonalArchive();
  const reference = referenceForRoute(system, route, documents);
  useEffect(() => {
    const entry = referenceForRoute(system, route, documents);
    if (entry) recordVisit(entry);
    if (
      route.split("/")[4] &&
      route.split("/")[3] !== "documentos" &&
      !route.includes("/ficha/campo/")
    ) {
      const frame = requestAnimationFrame(() =>
        document
          .querySelector(".library-article")
          ?.scrollIntoView({ block: "start" }),
      );
      return () => cancelAnimationFrame(frame);
    }
  }, [system, route, recordVisit]);
  const [indexOpen, setIndexOpen] = useState(
    () => !window.matchMedia("(max-width: 950px)").matches,
  );
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 950px)");
    const resize = () => setIndexOpen(!mobile.matches);
    mobile.addEventListener("change", resize);
    return () => mobile.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    if (window.matchMedia("(max-width: 950px)").matches) setIndexOpen(false);
  }, [route]);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [powerLevel, setPowerLevel] = useState("all");
  const [powerBranch, setPowerBranch] = useState("all");
  const base = `#/sistema/${system.id}`;
  const categorySlug = route.split("/")[3];
  const sectionSlug = route.split("/")[4];
  const category = categories.find((c) => c.id === categorySlug);
  const allSections = category
    ? system.sections.filter((s) => s.category === category.key)
    : [];
  const sections = allSections.filter((s) => s.group !== backgroundPages);
  const groups = [...new Set(sections.map((s) => s.group))];
  const linkedGroup = routeGroup(route, sections);
  const vampireIndex =
    system.id === "vampiro" &&
    [specialtiesGroup, traitsGroup].includes(linkedGroup);
  const backgroundIndex = linkedGroup === backgroundGroup;
  const nameFilter = normalize(query.trim());
  const filtered = backgroundIndex
    ? listBackgrounds(system).filter((s) =>
        normalize(s.title).includes(nameFilter),
      )
    : sections.filter(
        (s) =>
          ((linkedGroup || group) === "all" ||
            s.group === (linkedGroup || group)) &&
          (powerLevel === "all" ||
            (s.power && String(s.power.level) === powerLevel)) &&
          (powerBranch === "all" || s.power?.branch === powerBranch) &&
          normalize(
            `${s.title} ${s.body} ${s.group} ${s.edition} ${optionKeywords(s)} ${searchableRules(s.power)}`,
          ).includes(normalize(query)),
      );
  const arcanoiDirectory =
    system.id === "aparicao"
      ? system.sections.find((s) => s.id === "mechanics-arcanoi-arcanoi")
      : null;
  const article = allSections.find((s) => s.id === sectionSlug);
  useEffect(() => {
    setQuery("");
    setGroup("all");
    setPowerLevel("all");
    setPowerBranch("all");
  }, [categorySlug, system.id]);
  useEffect(() => {
    if (linkedGroup) {
      setQuery("");
      setGroup(linkedGroup);
      setPowerLevel("all");
      setPowerBranch("all");
    }
  }, [linkedGroup, system.id]);
  useEffect(() => {
    if (!sectionSlug && group === backgroundGroup) {
      setQuery("");
      setGroup("all");
    }
  }, [sectionSlug, group]);
  function leaveLinkedGroup() {
    if (sectionSlug === "categoria") location.hash = `${base}/${category.id}`;
  }
  function openGroup(nextGroup) {
    location.hash = groupHref(system.id, category.key, nextGroup);
  }
  return (
    <div
      className={`detail-page ${system.kind} ${category?.key === "mechanics" ? "library-mechanics-page" : ""}`}
    >
      <a className="back-link" href={categorySlug ? base : "#"}>
        ← {categorySlug ? "Voltar às áreas do sistema" : "Voltar ao acervo"}
      </a>
      <section className="detail-hero library-hero">
        <div>
          <div className="eyebrow">WORLD OF DARKNESS / {system.original}</div>
          <h1>
            <SystemLabel system={system} />
            <span>{system.subtitle}</span>
          </h1>
          <p>{system.description}</p>
        </div>
      </section>
      <div className="detail-tools">
        <span>
          {system.sections.length} entradas · {system.editions.join(", ")}
        </span>
        {!article && reference && <FavoriteControl entry={reference} />}
      </div>
      {!categorySlug ? (
        <>
          <div className="area-grid">
            {categories.map((c) => (
              <a className="area-card" href={`${base}/${c.id}`} key={c.id}>
                <span className="eyebrow">{c.name.toUpperCase()}</span>
                <h2>
                  {c.name} <span>→</span>
                </h2>
                <p>{c.description}</p>
                <small>
                  {system.sections.filter((s) => s.category === c.key).length}{" "}
                  entradas{c.key === "sheet" ? " + ficha preenchível" : ""}
                </small>
              </a>
            ))}
          </div>
          <WikiDirectory system={system} />
        </>
      ) : categorySlug === "documentos" ? (
        <DocumentReader system={system} route={route} />
      ) : !category ? (
        <div className="empty-state">
          <h2>Área não encontrada</h2>
          <p>Escolha Lore, Mecânica ou Ficha.</p>
          <a className="button" href={base}>
            Ver áreas do sistema
          </a>
        </div>
      ) : (
        <>
          <nav className="area-tabs" aria-label="Áreas do sistema">
            {categories.map((c) => (
              <a
                key={c.id}
                href={`${base}/${c.id}`}
                aria-current={c.id === category.id ? "page" : undefined}
              >
                {c.name}
              </a>
            ))}
          </nav>
          <h2 className="library-heading">
            {category.name} — <SystemLabel system={system} />
          </h2>
          {category.key === "mechanics" && !sectionSlug && (
            <WikiDirectory system={system} />
          )}
          {category.key === "sheet" && (
            <>
              <ExperienceCosts system={system} />
              <CharacterSheet system={system} route={route} />
            </>
          )}
          {category.key === "mechanics" && arcanoiDirectory && (
            <a
              className="button arcanoi-home-link"
              href={`${base}/mecanica/${arcanoiDirectory.id}`}
            >
              Consultar os 16 Arcanoi →
            </a>
          )}
          <div className="library-layout">
            <details
              className="library-index-panel"
              open={indexOpen}
              onToggle={(event) => setIndexOpen(event.currentTarget.open)}
            >
              <summary>
                Índice e filtros <span>{filtered.length} entradas</span>
              </summary>
              <div className="library-index-tools">
                <div className="library-filters">
                  <label>
                    Buscar nesta área
                    <input
                      aria-label="Buscar nesta área"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Ex.: antecedentes, Força de Vontade, Glamour…"
                    />
                  </label>
                  <label>
                    Categoria
                    <select
                      aria-label="Categoria"
                      value={group}
                      onChange={(e) => {
                        if (e.target.value === backgroundGroup) {
                          openGroup(backgroundGroup);
                          return;
                        }
                        leaveLinkedGroup();
                        setGroup(e.target.value);
                      }}
                    >
                      <option value="all">Todas as categorias</option>
                      {groups.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {!vampireIndex &&
                  !backgroundIndex &&
                  sections.some((s) => s.power) && (
                    <div className="power-filters">
                      <label>
                        Nível
                        <select
                          aria-label="Filtrar poderes por nível"
                          value={powerLevel}
                          onChange={(e) => setPowerLevel(e.target.value)}
                        >
                          <option value="all">Todos os níveis e tópicos</option>
                          {[1, 2, 3, 4, 5].map((level) => (
                            <option key={level} value={String(level)}>
                              Nível {level}
                            </option>
                          ))}
                          <option value="null">Sem nível numérico</option>
                        </select>
                      </label>
                      <label>
                        Tipo de poder
                        <select
                          aria-label="Filtrar por tipo de poder"
                          value={powerBranch}
                          onChange={(e) => setPowerBranch(e.target.value)}
                        >
                          <option value="all">Todos os tipos</option>
                          {[
                            ...new Set(
                              sections
                                .filter((s) => s.power)
                                .map((s) => s.power.branch),
                            ),
                          ].map((branch) => (
                            <option key={branch}>{branch}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                <div className="results-label" role="status">
                  {filtered.length} entradas encontradas nesta área
                </div>
              </div>
              <nav className="library-index" aria-label="Tópicos da área">
                {groups
                  .filter((g) => group === "all" || g === group)
                  .map((g) => {
                    const items = filtered.filter((s) => s.group === g);
                    return items.length ? (
                      <section key={g}>
                        <h3>{g}</h3>
                        {items.map((s) => (
                          <a
                            href={`${base}/${category.id}/${s.id}`}
                            key={s.id}
                            aria-current={
                              article?.id === s.id ? "page" : undefined
                            }
                          >
                            {system.id === "vampiro" ? shortTopic(s) : s.title}
                            <small>{s.edition}</small>
                          </a>
                        ))}
                      </section>
                    ) : null;
                  })}
                {!filtered.length && <p>Nenhuma entrada com esses filtros.</p>}
              </nav>
            </details>
            <article className="reading-content library-article">
              {sectionSlug && !article && !linkedGroup ? (
                <>
                  <h2>Tópico não encontrado</h2>
                  <p>Escolha uma entrada do índice desta área.</p>
                </>
              ) : article ? (
                <>
                  {(article.group === backgroundGroup ||
                    article.group === backgroundPages ||
                    article === backgroundRule(system)) && (
                    <a
                      className="text-button"
                      href={groupHref(system.id, "mechanics", backgroundGroup)}
                    >
                      ← Lista de antecedentes
                    </a>
                  )}
                  <div className="eyebrow">{article.group}</div>
                  <h2>{article.title}</h2>
                  {reference && <FavoriteControl entry={reference} />}
                  <div className="article-meta">
                    <span>{article.edition}</span>
                    <span>{article.status}</span>
                  </div>
                  {(!article.power ||
                    article.body !== article.power.effect) && (
                    <div className="article-body">
                      <RollText text={article.body} />
                    </div>
                  )}
                  {system.id === "vampiro" && (
                    <VampireArticle article={article} />
                  )}
                  {arcanoiDirectory && article.id === arcanoiDirectory.id && (
                    <ArcanoiDirectory system={system} base={base} />
                  )}
                  {article.power && <PowerDetails power={article.power} />}
                  <PowerProgression
                    system={system}
                    article={article}
                    base={base}
                  />
                  <SourceText article={article} system={system} />
                  <div className="source">
                    <span>
                      <strong>Fonte:</strong> {article.source}
                      <br />
                      <small>
                        {sources.find((s) => s.id === article.sourceId)?.note}
                      </small>
                    </span>
                  </div>
                </>
              ) : linkedGroup ? (
                <>
                  <button
                    className="text-button"
                    onClick={() => {
                      leaveLinkedGroup();
                      setGroup("all");
                      setQuery("");
                    }}
                  >
                    ← Todas as categorias
                  </button>
                  <h2>{linkedGroup}</h2>
                  {backgroundIndex ? (
                    <BackgroundDirectory
                      system={system}
                      items={filtered}
                      query={query}
                      onQuery={setQuery}
                    />
                  ) : vampireIndex ? (
                    <VampireIndex
                      group={linkedGroup}
                      sections={sections}
                      query={query}
                      onQuery={setQuery}
                    />
                  ) : (
                    <p>Escolha o tópico que deseja consultar.</p>
                  )}
                  {vampireIndex && !filtered.length && (
                    <p role="status">Nenhuma opção encontrada.</p>
                  )}
                  {!backgroundIndex && (
                    <div className="topic-summary">
                      {filtered
                        .filter((section) => section.group === linkedGroup)
                        .map((section) => (
                          <a
                            href={`${base}/${category.id}/${section.id}`}
                            key={section.id}
                          >
                            <strong>
                              {vampireIndex
                                ? shortTopic(section)
                                : section.title}
                            </strong>
                            <span>{topicLabel(section)} →</span>
                          </a>
                        ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="eyebrow">CONSULTA ORGANIZADA</div>
                  <h2>Escolha um tópico</h2>
                  <p className="reading-intro">
                    As informações de {category.name.toLowerCase()} estão
                    separadas por categoria no índice. Use a busca para
                    localizar um termo no título ou no texto das entradas.
                  </p>
                  <div className="topic-summary">
                    {groups.map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => openGroup(g)}
                      >
                        <strong>{g}</strong>
                        <span>
                          {sections.filter((s) => s.group === g).length}{" "}
                          entradas
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </article>
          </div>
        </>
      )}
    </div>
  );
}
function shortTopic(section) {
  if (section.skillId) return section.title.replace(/^Especializações de /, "");
  if (section.traits)
    return section.title.replace(/^Vantagens e desvantagens · /, "");
  return section.title;
}

function topicLabel(section) {
  if (section.traits)
    return section.traits.length === 1
      ? "1 opção"
      : section.traits.length + " opções";
  if (section.specialties) return section.specialties.length + " exemplos";
  return "Abrir tópico";
}

function WikiDirectory({ system }) {
  const entries = wikiDirectories(system);
  if (!entries.length) return null;
  return (
    <>
      {system.id === "vampiro" && <VampireTopics />}
      <section
        className="wiki-directory"
        aria-label="Wiki de mecânicas — identidades"
      >
        <h2>Identidades e suas mecânicas</h2>
        <p>
          Consulte benefícios, limitações e regras de cada grupo, com a fonte e
          as páginas do PDF. Opções e variantes mantêm a identificação do livro.
        </p>
        <nav className="topic-summary" aria-label="Índices de identidades">
          {entries.map((entry) => (
            <a href={entry.href} key={entry.group}>
              <strong>{entry.title}</strong>
              <span>{entry.count} entradas →</span>
            </a>
          ))}
        </nav>
      </section>
    </>
  );
}
function ArcanoiDirectory({ system, base }) {
  const families = system.sections.filter(
    (s) => s.group === "Arcanoi — fundamentos" && s.powerFamily,
  );
  return (
    <section
      className="arcanoi-directory"
      aria-label="Diretório dos 16 Arcanoi"
    >
      <h3>Escolha um Arcanos</h3>
      <p>
        Abra um Arcanos para comparar seus cinco níveis. Em cada nível você
        encontra a arte Comum, a arte Iniciada e o efeito de cada uma. A entrada
        individual traz o sistema, as condições e a fonte.
      </p>
      <div className="arcanoi-grid">
        {families.map((family) => {
          const powers = system.sections.filter(
            (s) => s.power && s.power.family === family.powerFamily,
          );
          return (
            <article className="arcanoi-card" key={family.id}>
              <h4>
                <a href={`${base}/mecanica/${family.id}`}>{family.title} →</a>
              </h4>
              <p>{family.body.split("\n\n")[0]}</p>
              <span>
                {powers.filter((p) => p.power.branch === "Comum").length} artes
                Comuns ·{" "}
                {powers.filter((p) => p.power.branch === "Iniciada").length}{" "}
                Iniciadas
              </span>
              <ol aria-label={`Níveis de ${family.title}`}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <li key={level}>
                    <strong>Nível {level}</strong>
                    {powers
                      .filter((p) => p.power.level === level)
                      .map((power) => (
                        <a href={`${base}/mecanica/${power.id}`} key={power.id}>
                          <small>{power.power.branch}</small>
                          {power.title
                            .replace(/^[1-5] · /, "")
                            .replace(" (Iniciada)", "")}
                        </a>
                      ))}
                  </li>
                ))}
              </ol>
              <a className="text-button" href={`${base}/mecanica/${family.id}`}>
                Ver explicação dos cinco níveis →
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PowerProgression({ system, article, base }) {
  const family = article.power?.family || article.powerFamily;
  if (!family) return null;
  const related = system.sections.filter(
    (s) => s.power && normalize(s.power.family) === normalize(family),
  );
  if (!related.length) return null;
  const levels = [...new Set(related.map((s) => s.power.level))].sort(
    (a, b) => (a ?? 99) - (b ?? 99),
  );
  return (
    <section
      className="power-progression"
      aria-label={`Efeitos por nível de ${family}`}
    >
      <h3>
        {levels.every((level) => level === null)
          ? "Opções e distinções"
          : "O que cada nível faz"}{" "}
        — {family}
      </h3>
      {system.id === "vampiro" && (
        <p>
          Em V5, o nível libera opções de poderes. A personagem escolhe o que
          aprende; não recebe automaticamente todos os poderes listados no
          nível.
        </p>
      )}
      {system.id === "aparicao" && (
        <p>
          Cada nível tem uma arte Comum e uma arte Iniciada, com efeitos
          diferentes. O acesso às artes Iniciadas depende do aprendizado e da
          tradição; elas não são recebidas automaticamente com a arte Comum.
        </p>
      )}
      {system.id === "mago" && (
        <p>
          Cada graduação amplia os Efeitos que a Esfera permite construir.
          Arete, foco, sucessos e outras Esferas podem ser necessários. As
          alternativas opcionais substituem suas correspondentes quando adotadas
          pela mesa; não são Esferas adicionais obrigatórias.
        </p>
      )}
      {levels.map((level) => (
        <details
          key={level ?? "none"}
          open={related.length <= 10 || article.power?.level === level}
        >
          <summary>
            {level === null ? "Opções sem nível numérico" : `Nível ${level}`} ·{" "}
            {related.filter((s) => s.power.level === level).length} opções
          </summary>
          <div>
            {related
              .filter((s) => s.power.level === level)
              .map((s) => (
                <div className="power-choice" key={s.id}>
                  <a href={`${base}/mecanica/${s.id}`}>{s.title}</a>
                  <span className="power-branch">
                    {system.id === "aparicao"
                      ? `Arte ${s.power.branch}`
                      : s.power.branch}{" "}
                    · {s.edition}
                  </span>
                  <p>{s.power.effect}</p>
                  <PowerQuickFacts power={s.power} />
                </div>
              ))}
          </div>
        </details>
      ))}
    </section>
  );
}
