import { canonicalGroup } from "./backgrounds.js";

const areas = { mechanics: "mecanica", lore: "lore", sheet: "ficha" };
export const articleHref = (systemId, article) =>
  `#/sistema/${systemId}/${areas[article.category]}/${article.id}`;
export const groupHref = (systemId, category, group) =>
  `#/sistema/${systemId}/${areas[category]}/categoria/${encodeURIComponent(group)}`;
export function routeGroup(route, sections) {
  const parts = route.split("/");
  if (parts[4] !== "categoria" || parts.length !== 6) return null;
  try {
    const original = decodeURIComponent(parts[5]);
    if (encodeURIComponent(original) !== parts[5]) return null;
    const name = canonicalGroup(parts[2], original);
    return sections.some((section) => section.group === name) ? name : null;
  } catch {
    return null;
  }
}
