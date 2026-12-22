export const backgroundGroup = "Antecedentes";
export const backgroundPages = "Antecedentes · texto integral";

// Existing bookmarks from the page index and the H5 directory.
export function canonicalGroup(systemId, name) {
  if (
    (systemId === "mago" && name === backgroundPages) ||
    (systemId === "cacador" && name === "Antecedentes H5")
  )
    return backgroundGroup;
  return name;
}

const rules = {
  vampiro: "mechanics-regras-basicas-vantagens-e-defeitos",
  changeling: "mechanics-antecedentes-antecedentes-compartilhados",
  cacador: "mechanics-h5-regras-h5-criacao-roteiro",
  mago: "mechanics-antecedentes-antecedentes-e-outras-caracteristicas",
  aparicao: "mechanics-antecedentes-antecedentes",
};

export function backgroundRule(system) {
  return system.sections.find((s) => s.id === rules[system.id]);
}

export function listBackgrounds(system) {
  return system.sections
    .filter((s) => s.category === "mechanics" && s.group === backgroundGroup)
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}
