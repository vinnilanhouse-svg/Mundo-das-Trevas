import { normalizeSearch } from "./search-query.js";

export const specialtiesGroup = "Especializações";
export const traitsGroup = "Vantagens e desvantagens";
export const traitKinds = ["Antecedente", "Qualidade", "Defeito", "Vantagem"];

export function traitCost({ cost }) {
  if (!cost) return "Ver custo na fonte";
  if (cost === "Sem pontos") return cost;
  return cost === "1" ? "1 ponto" : cost + " pontos";
}

export function vampireOptions(system) {
  const traits = [];
  const skills = new Map();
  const disciplines = new Map();
  for (const article of system.sections) {
    if (article.skillId) skills.set(article.skillId, article);
    if (article.traits) traits.push(...article.traits);
    if (article.group === "Disciplinas" && article.powerFamily)
      disciplines.set(normalizeSearch(article.powerFamily), {
        article,
        powers: [],
      });
  }
  for (const { power, title } of system.sections) {
    if (power)
      disciplines.get(normalizeSearch(power.family))?.powers.push(title);
  }
  const byKind = new Map(
    ["", ...traitKinds].map((kind) => [
      kind,
      traits.filter((trait) => !kind || trait.kind === kind),
    ]),
  );
  return { skills, disciplines, byKind };
}

export function traitTotals(fields, values) {
  const totals = { advantages: 0, flaws: 0, unclassified: 0 };
  for (let i = 0; i < fields.length; i += 3) {
    const kind = values[fields[i].id];
    const points = values[fields[i + 2].id];
    if (kind === "Defeito") totals.flaws += points;
    else if (traitKinds.includes(kind)) totals.advantages += points;
    else totals.unclassified += points;
  }
  return totals;
}
