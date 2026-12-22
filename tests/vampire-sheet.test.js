import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSheetLayout } from "../src/sheet-layout.js";
import { createSheetReferences } from "../src/sheet-references.js";
import { articleHref } from "../src/library-routes.js";
import { createArchiveIndex, searchArchive } from "../src/archive-search.js";
import {
  emptySheet,
  exportValues,
  importValues,
} from "../src/character-sheets.js";
import {
  vampireOptions,
  traitCost,
  traitKinds,
  traitTotals,
} from "../src/vampire-options.js";

const system = JSON.parse(
  readFileSync(new URL("../src/content.json", import.meta.url)),
).find((s) => s.id === "vampiro");
const blocks = getSheetLayout(system).pages.flatMap((p) =>
  p.sections.flatMap((s) => s.columns.flat()),
);
const options = vampireOptions(system);
const fields = blocks.find((b) => b.variant === "traits").fields;

test("V5 oferece seis Disciplinas com cinco poderes cada e os campos das duas folhas", () => {
  const form = emptySheet(system);
  const disciplines = blocks.filter((b) => b.variant === "discipline");
  assert.equal(disciplines.length, 6);
  for (const {
    fields: [name, rating, ...powers],
  } of disciplines) {
    assert.match(name.id, /^disciplina-[1-6]-nome$/);
    assert.equal(rating.max, 5);
    assert.equal(rating.kind, "rating");
    assert.equal(powers.length, 5);
    assert.ok(powers.every((p) => form[p.id] === ""));
  }
  assert.ok(
    options.disciplines
      .get("animalismo")
      .powers.some((title) => title.includes("Famulus")),
  );
  for (const key of [
    "sangue-ressonancia",
    "principios-da-cronica",
    "perdicao-do-cla",
    "potencia-surto-de-sangue",
    "potencia-quantidade-recuperada",
    "potencia-bonus-de-poder",
    "potencia-rerrolagem-de-sangue",
    "potencia-penalidade-de-alimentacao",
    "potencia-gravidade-da-perdicao",
    "idade-verdadeira",
    "idade-aparente",
    "data-de-nascimento",
    "data-de-morte",
    "aparencia",
    "tracos-distintivos",
    "anotacoes-historia-e-notas",
    "notas",
  ])
    assert.equal(form[key], "", key);
  assert.equal(form["experiencia-gasta"], 0);
});

test("cada Habilidade leva aos exemplos corretos de Westhaven e aceita uma especialização própria", () => {
  const refs = createSheetReferences(system);
  const skills = blocks
    .filter((b) => b.variant === "skills")
    .flatMap((b) => b.fields);
  assert.equal(skills.length, 54);
  assert.equal(options.skills.size, 27);
  for (let i = 0; i < skills.length; i += 2) {
    const skill = skills[i],
      specialty = skills[i + 1];
    assert.equal(specialty.id, "especializacao-" + skill.id);
    assert.equal(specialty.kind, "text");
    const article = options.skills.get(skill.id);
    assert.ok(article.specialties.length > 0);
    assert.equal(article.sourceId, "westhaven");
    assert.ok(["37", "38"].includes(article.pages));
    assert.equal(refs.field(specialty).href, articleHref(system.id, article));
  }
});

test("os custos de Westhaven preservam alternativas, contrapartidas e referências de página", () => {
  const topics = system.sections.filter((s) => s.traits);
  assert.equal(topics.length, 40);
  assert.equal(options.byKind.get("").length, 328);
  for (const topic of topics) {
    const [first, last = first] = topic.pages.split("–").map(Number);
    assert.equal(topic.sourceId, "westhaven");
    assert.match(topic.status, /fã/);
    assert.ok(first >= 46 && last <= 92);
    assert.ok(topic.traits.length);
    for (const trait of topic.traits) {
      assert.ok(trait.name.trim() && traitKinds.includes(trait.kind));
      assert.ok(trait.page >= first && trait.page <= last, trait.name);
      assert.ok(options.byKind.get(trait.kind).includes(trait));
    }
  }
  assert.equal(traitCost({ cost: "1/3" }), "1/3 pontos");
  assert.equal(traitCost({ cost: "Sem pontos" }), "Sem pontos");
  assert.equal(traitCost({}), "Ver custo na fonte");
});

test("as 11 linhas distinguem Vantagens, Defeitos e pontos sem tipo, sem alterar fichas antigas", () => {
  assert.equal(fields.length, 33);
  const legacy = {
    "identidade-nome": "Eva",
    "anotacoes-historia-e-notas": "Arquivo da família",
    "disciplinas-poderes-e-fontes": "Consulte a mesa",
  };
  const sheet = importValues(system, exportValues(system, legacy));
  assert.deepEqual(sheet, { ...emptySheet(system), ...legacy });
  Object.assign(sheet, {
    "traco-1-nome": "Contatos",
    "traco-1-tipo": "Antecedente",
    "traco-1-pontos": 3,
    "traco-2-tipo": "Qualidade",
    "traco-2-pontos": 4,
    "traco-3-pontos": 1,
    "traco-11-tipo": "Defeito",
    "traco-11-pontos": 2,
    "especializacao-habilidades-fisicas-armas-brancas":
      "Esgrima, duelo às cegas",
    "disciplina-6-poder-5": "Escolha da mesa",
    "experiencia-gasta": 15,
  });
  assert.deepEqual(traitTotals(fields, sheet), {
    advantages: 7,
    flaws: 2,
    unclassified: 1,
  });
  assert.deepEqual(importValues(system, exportValues(system, sheet)), sheet);
  assert.throws(() =>
    importValues(
      system,
      exportValues(system, { ...sheet, "traco-11-pontos": 6 }),
    ),
  );
});

test("a busca de V5 encontra exemplos e traços pelo nome", () => {
  const index = createArchiveIndex([system]);
  for (const [query, title] of [
    ["sabujo de sangue", "Vantagens e desvantagens · Alimentação"],
    ["esgrima", "Especializações de Armas Brancas"],
    ["especialização", "Especializações"],
    ["desvantagens", "Vantagens e desvantagens"],
  ])
    assert.equal(searchArchive(index, query)[0].title, title);
});
