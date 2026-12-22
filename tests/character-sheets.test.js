import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  addSheet,
  deleteActive,
  emptySheet,
  exportValues,
  importValues,
  openSheets,
  replaceActive,
  sheetNames,
} from "../src/character-sheets.js";
import { creationGuide } from "../src/creation-guide.js";
import { createSheetReferences } from "../src/sheet-references.js";
import { articleHref, groupHref } from "../src/library-routes.js";
import { createAnalyticsRoutes } from "../src/analytics-routes.js";

const systems = JSON.parse(
  readFileSync(new URL("../src/content.json", import.meta.url)),
);
const nameKey = "identidade-nome";
function memory() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

test("cada sistema preserva as fichas por nome, a seleção e campos da versão antiga", () => {
  const storage = memory();
  for (const system of systems) {
    const key = "arquivo-trevas-sheet-v1-" + system.id;
    const legacy = { [nameKey]: "Íris", legado: system.id };
    storage.setItem(key, JSON.stringify(legacy));
    const session = openSheets(system, storage);
    const original = { ...emptySheet(system), ...legacy };
    assert.deepEqual(session.book.sheets, [original]);
    const second = { ...emptySheet(system), [nameKey]: "André" };
    let next = addSheet(session.book, second);
    session.save(next);
    assert.equal(storage.getItem(key), null);
    assert.deepEqual(openSheets(system, storage).book, next);
    const clone = importValues(system, exportValues(system, second));
    next = addSheet(next, clone);
    assert.deepEqual(sheetNames(next.sheets), [
      "Íris",
      "André · ficha 2",
      "André · ficha 3",
    ]);
    next = replaceActive(next, { ...clone, [nameKey]: "Outra" });
    assert.deepEqual(sheetNames(next.sheets), ["Íris", "André", "Outra"]);
    next = deleteActive({ ...next, active: 1 });
    assert.equal(next.active, 1);
    session.save(next);
  }
  for (const system of systems) {
    const session = openSheets(system, storage);
    assert.equal(session.book.sheets[0].legado, system.id);
    assert.deepEqual(sheetNames(session.book.sheets), ["Íris", "Outra"]);
    session.save(deleteActive(deleteActive(session.book)));
    assert.deepEqual(openSheets(system, storage).book, {
      active: 0,
      sheets: [],
    });
  }
});

test("migração não perde o original se o navegador estiver cheio e abas antigas não sobrescrevem fichas", () => {
  const storage = memory();
  const system = systems[0];
  const key = "arquivo-trevas-sheet-v1-" + system.id;
  const legacy = JSON.stringify({ [nameKey]: "Marcela" });
  storage.setItem(key, legacy);
  const full = openSheets(system, {
    ...storage,
    setItem: () => {
      throw Error("cheio");
    },
  });
  assert.throws(() => full.save(full.book), /cheio/);
  assert.equal(storage.getItem(key), legacy);
  const first = openSheets(system, storage);
  const second = openSheets(system, storage);
  first.save(addSheet(first.book, emptySheet(system)));
  assert.throws(() => second.save(second.book), /outra aba/);
  assert.equal(openSheets(system, storage).book.sheets.length, 2);
  storage.setItem(
    "arquivo-trevas-sheets-v2-" + system.id,
    '{"active":2,"sheets":[]}',
  );
  assert.throws(() => openSheets(system, storage), /inválida/);
});

test("importação continua compatível com JSON v1 e rejeita outro sistema, edição ou campo inválido", () => {
  const [system, other] = systems;
  const data = exportValues(system, { [nameKey]: "Lúcia", antigo: 27 });
  assert.equal(data.format, "arquivo-trevas-sheet-v1");
  assert.equal(importValues(system, data).antigo, 27);
  assert.throws(() => importValues(other, data));
  assert.throws(() => importValues(system, { ...data, edition: "outra" }));
  for (const values of [
    null,
    [],
    { [nameKey]: 3 },
    { "atributos-fisicos-forca": -1 },
  ])
    assert.throws(() => importValues(system, { ...data, values }));
});

test("todos os passos de criação levam a campos e referências reais do próprio sistema", () => {
  const analytics = createAnalyticsRoutes(systems);
  for (const system of systems) {
    const guide = creationGuide(system, createSheetReferences(system));
    const valid = new Set(
      system.sections.flatMap((entry) => [
        articleHref(system.id, entry),
        groupHref(system.id, entry.category, entry.group),
      ]),
    );
    const fields = emptySheet(system);
    assert.ok(guide.length >= 5);
    for (const step of guide) {
      assert.ok(step.title && step.text && step.links.length);
      assert.ok(valid.has(step.rule.href), step.rule.href);
      for (const { id, href } of step.links) {
        assert.ok(Object.hasOwn(fields, id), id);
        assert.equal(href, `#/sistema/${system.id}/ficha/campo/${id}`);
        assert.equal(analytics.pathFor(href), null);
      }
    }
  }
});
