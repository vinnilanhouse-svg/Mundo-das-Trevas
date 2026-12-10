import { groupHref } from "./library-routes.js";

const directories = {
  vampiro: [
    ["Clãs", "Clãs — disciplinas e perdições"],
    ["Compulsões de clã", "Compulsões de clã"],
    ["Caitiff e condições", "Linhagens e condições"],
  ],
  mago: [["Nove Tradições", "Nove Tradições"]],
  changeling: [
    ["Kith principais", "Kith — benefícios e fraquezas"],
    ["Outros kith", "Kith — opções do apêndice"],
    ["Nunnehi", "Gallain — Nunnehi"],
    ["Vocações Menehune", "Gallain — vocações Menehune"],
    ["Inanimae", "Gallain — Inanimae"],
    ["Hsien", "Gallain — Hsien"],
    ["Thallain", "Thallain — dons e vulnerabilidades"],
    ["Adhene", "Adhene — Direitos Inatos e Fraquezas"],
    ["Regras dos povos", "Gallain — regras próprias"],
  ],
};

export function wikiDirectories(system) {
  return (directories[system.id] || []).flatMap(([title, group]) => {
    const count = system.sections.filter(
      (section) => section.category === "mechanics" && section.group === group,
    ).length;
    return count ? [{ title, group, count, href: groupHref(system.id, "mechanics", group) }] : [];
  });
}
