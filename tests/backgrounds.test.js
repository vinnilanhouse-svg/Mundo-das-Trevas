import { test } from "node:test";
import assert from "node:assert/strict";
import systems from "../src/content.json" with { type: "json" };
import { backgroundRule, listBackgrounds } from "../src/backgrounds.js";
import {
  createArchiveIndex,
  queryArchive,
  searchArchive,
} from "../src/archive-search.js";
import { citedPages, documents } from "../src/document-data.js";
import { articleHref, groupHref, routeGroup } from "../src/library-routes.js";
import { referenceForRoute } from "../src/personal-archive.js";
import { parseSearchRoute, searchHref } from "../src/search-routes.js";
import { createSheetReferences } from "../src/sheet-references.js";

const expected = {
  vampiro: [12, "Ficha de Conhecimento", "Mawla"],
  cacador: [10, "Base", "Mentor e Adversário"],
  changeling: [10, "Quimeras", "Séquito"],
  mago: [33, "Avatar / Gênio", "Palácio Mental", "Totem", "Vidas Passadas"],
  aparicao: [11, "Relíquia", "Eidolon"],
};
const mechanics = (system) =>
  system.sections.filter((s) => s.category === "mechanics");

for (const system of systems) {
  test(
    system.id +
      " abre pela ficha a lista alfabética de Antecedentes com fontes",
    () => {
      const [count, ...examples] = expected[system.id];
      const options = listBackgrounds(system);
      const names = options.map((item) => item.title);
      assert.equal(names.length, count);
      assert.equal(new Set(names).size, count);
      assert.deepEqual(
        names,
        [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
      );
      for (const name of examples) assert.ok(names.includes(name), name);
      const group = system.sheet.groups.find((g) => g.title === "Antecedentes");
      const ref = createSheetReferences(system).field(group.fields[0]);
      assert.equal(ref.href, groupHref(system.id, "mechanics", "Antecedentes"));
      assert.equal(routeGroup(ref.href, mechanics(system)), "Antecedentes");
      assert.equal(referenceForRoute(system, ref.href).kind, "group");
      const rule = backgroundRule(system);
      assert.ok(rule && !options.includes(rule));
      assert.equal(rule.category, "mechanics");
      for (const item of options) {
        assert.doesNotMatch(item.title, /^Livro p\.|^Antecedentes/i);
        const link = articleHref(system.id, item);
        assert.equal(referenceForRoute(system, link).title, item.title);
        assert.ok(item.body.trim().length > 30);
        const book = documents.find(
          (d) => d.system === system.id && d.sourceId === item.sourceId,
        );
        const pages = citedPages(item.pages, book.pages);
        assert.ok(pages.length > 0, item.title);
        if (system.id === "mago") {
          assert.equal(item.sourceId, "m20-part-7");
          assert.deepEqual(
            pages.map((page) => page + 299),
            citedPages(item.printedPages, 328),
          );
        }
      }
    },
  );
}

test("Endereços antigos de Mago e Caçador abrem a lista e preservam favoritos", () => {
  for (const [systemId, group] of [
    ["mago", "Antecedentes · texto integral"],
    ["cacador", "Antecedentes H5"],
  ]) {
    const system = systems.find((s) => s.id === systemId);
    const old = groupHref(systemId, "mechanics", group);
    assert.equal(routeGroup(old, mechanics(system)), "Antecedentes");
    const saved = referenceForRoute(system, old);
    assert.equal(saved.title, "Antecedentes");
    assert.equal(saved.href, old);
    assert.equal(
      parseSearchRoute(searchHref("Contatos", { systemId, group }), systems)
        .group,
      "Antecedentes",
    );
    assert.equal(referenceForRoute(system, old + "/extra"), null);
  }
});

test("A busca prioriza os cinco índices por nome e mantém as fontes de Mago acessíveis", () => {
  const index = createArchiveIndex(systems);
  const results = searchArchive(index, "antecedentes");
  assert.deepEqual(
    new Set(results.map((item) => item.systemId)),
    new Set(Object.keys(expected)),
  );
  for (const result of results) {
    assert.equal(result.kind, "group");
    assert.equal(result.title, "Antecedentes");
  }
  const mago = systems.find((s) => s.id === "mago");
  const raw = "Antecedentes · texto integral";
  const pages = mechanics(mago).filter((item) => item.group === raw);
  assert.equal(pages.length, 28);
  for (const page of pages) {
    assert.equal(
      referenceForRoute(mago, articleHref("mago", page)).title,
      page.title,
    );
  }
  assert.ok(
    !index.some((result) => result.kind === "group" && result.group === raw),
  );
  const matches = queryArchive(index, "antecedentes", {
    systemId: "mago",
    limit: 1000,
  }).items;
  assert.ok(matches.every((item) => item.group !== raw));
  assert.equal(
    searchArchive(index, "palacio mental", { systemId: "mago" })[0].title,
    "Palácio Mental",
  );
  assert.equal(
    searchArchive(index, "Livro p. 301 Antecedentes", { systemId: "mago" })[0]
      .title,
    pages[0].title,
  );
});
