import { backgroundPages } from "./backgrounds.js";
import { articleHref, groupHref } from "./library-routes.js";

import {
  normalizeSearch,
  interpretSearchQuery,
  searchTitleTerms,
} from "./search-query.js";
export { normalizeSearch } from "./search-query.js";

const areaNames = { lore: "Lore", mechanics: "Mecânica", sheet: "Ficha" };
const flat = (text) =>
  String(text || "")
    .replace(/\s+/g, " ")
    .trim();

function entry(values) {
  const { text, aliases, ...metadata } = values;
  return {
    ...metadata,
    excerpt:
      values.excerpt.length > 280
        ? `${values.excerpt.slice(0, 277).replace(/\s+\S*$/, "")}…`
        : values.excerpt,
    titleText: normalizeSearch(values.title),
    titleTerms: searchTitleTerms(values.title),
    contextText: normalizeSearch(
      `${values.systemName} ${values.category} ${values.group || ""} ${values.aliases || ""}`,
    ),
    // Ranking uses individual body words, so store repeated words only once.
    bodyText: [...new Set(normalizeSearch(text).split(" "))].join(" "),
  };
}

export function optionKeywords(section) {
  if (section.specialties) return section.specialties.join(" ");
  return (
    section.traits
      ?.map(({ name, kind, clan }) => [name, kind, clan].join(" "))
      .join(" ") || ""
  );
}

// Build once from published content, never from private character sheets or localStorage.
export function createArchiveIndex(systems) {
  return systems.flatMap((system) => {
    const systemName = `${system.name} ${system.editionLabel}`;
    const common = {
      systemId: system.id,
      systemName,
      editionLabel: system.editionLabel,
    };
    const groups = new Map();
    const articles = system.sections.map((section) => {
      // Preserve full-text matches and direct links without a second background index.
      if (section.group !== backgroundPages) {
        const key = `${section.category}/${section.group}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(section);
      }
      const power = section.power;
      const text = [
        optionKeywords(section),
        section.intro,
        section.body,
        power?.family,
        power?.roll,
        power?.cost,
        power?.duration,
        power?.requirements,
        power?.resistance,
        power?.rules,
        ...(power?.rollNotes || []).map((note) => note.text),
      ]
        .filter(Boolean)
        .join(" ");
      return entry({
        ...common,
        id: `${system.id}/article/${section.id}`,
        kind: "article",
        transcription: /texto integral/i.test(section.group),
        title: section.title,
        category: areaNames[section.category],
        area: section.category,
        group: section.group,
        href: articleHref(system.id, section),
        excerpt: flat(section.body),
        text,
      });
    });
    const indexes = [...groups.values()].map((sections) => {
      const { category, group } = sections[0];
      return entry({
        ...common,
        id: `${system.id}/group/${category}/${group}`,
        kind: "group",
        title: group,
        category: areaNames[category],
        area: category,
        group,
        href: groupHref(system.id, category, group),
        excerpt: `${sections.length} ${sections.length === 1 ? "tópico organizado" : "tópicos organizados"}. Consulte o índice de ${group}.`,
        // Topic titles are enough to describe an index; full bodies belong to individual results.
        text: sections.map((section) => section.title).join(" "),
        aliases: group === "Arcanoi" ? "arcanos arcanois" : "",
      });
    });
    return [
      entry({
        ...common,
        id: `${system.id}/system`,
        kind: "system",
        title: systemName,
        category: "Sistema",
        area: "system",
        href: `#/sistema/${system.id}`,
        excerpt: system.description,
        text: `${system.subtitle} ${system.original} ${system.theme}`,
      }),
      ...indexes,
      ...articles,
    ];
  });
}

function hasWord(text, token) {
  return (
    text === token ||
    text.startsWith(`${token} `) ||
    text.endsWith(` ${token}`) ||
    text.includes(` ${token} `)
  );
}

function relevance(item, query) {
  if (item.group === backgroundPages && /^antecedentes?$/.test(query.phrase))
    return 0;
  const allText = `${item.titleText} ${item.contextText} ${item.bodyText}`;
  if (
    !query.terms.every((term) =>
      term.alternatives.some((word) => allText.includes(word)),
    )
  )
    return 0;
  const titleTerms = item.titleTerms || searchTitleTerms(item.title);
  let score = 0;
  if (item.titleText === query.original || titleTerms === query.phrase)
    score += 1000;
  else if (
    item.titleText.startsWith(query.original) ||
    titleTerms.startsWith(query.phrase)
  )
    score += 500;
  else if (
    item.titleText.includes(query.original) ||
    titleTerms.includes(query.phrase)
  )
    score += 350;
  if (
    query.terms.every((term) =>
      term.alternatives.some((word) => item.titleText.includes(word)),
    )
  )
    score += 200;
  for (const term of query.terms) {
    if (term.alternatives.some((word) => hasWord(item.titleText, word)))
      score += 80;
    else if (term.alternatives.some((word) => item.titleText.includes(word)))
      score += 35;
    if (term.alternatives.some((word) => hasWord(item.contextText, word)))
      score += 12;
    if (term.alternatives.some((word) => hasWord(item.bodyText, word)))
      score += 2;
  }
  if (item.kind === "group") score += 15;
  if (item.kind === "system") score += 8;
  // Keep literal pages searchable while favoring organized explanations.
  return item.transcription ? score * 0.65 : score;
}

export function searchArchive(
  index,
  query,
  { systemId = null, limit = 5 } = {},
) {
  if (!Number.isFinite(limit) || limit <= 0) return [];
  return queryArchive(index, query, {
    systemId,
    limit: Math.min(5, Math.floor(limit)),
  }).items;
}

export function queryArchive(
  index,
  query,
  {
    systemId = null,
    area = null,
    edition = null,
    group = null,
    offset = 0,
    limit = 20,
  } = {},
) {
  const interpreted = interpretSearchQuery(query);
  if (!interpreted.terms.length) return { items: [], total: 0 };
  const results = index
    .filter((item) => !systemId || item.systemId === systemId)
    .filter((item) => !area || item.area === area)
    .filter((item) => !edition || item.editionLabel === edition)
    .filter((item) => !group || item.group === group)
    .map((item) => ({ ...item, score: relevance(item, interpreted) }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.title.localeCompare(b.title, "pt-BR") ||
        a.id.localeCompare(b.id),
    );
  const start = Number.isFinite(offset) ? Math.max(0, Math.floor(offset)) : 0;
  const size = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 20;
  return { items: results.slice(start, start + size), total: results.length };
}
