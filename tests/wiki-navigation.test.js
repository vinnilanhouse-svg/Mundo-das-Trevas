import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wikiDirectories } from '../src/wiki-navigation.js';
import { routeGroup } from '../src/library-routes.js';

const systems = JSON.parse(readFileSync(new URL('../src/content.json', import.meta.url)));

test('índices da wiki abrem grupos reais sem misturar sistemas ou lore', () => {
  for (const system of systems) {
    const mechanics = system.sections.filter(section => section.category === 'mechanics');
    for (const entry of wikiDirectories(system)) {
      assert.equal(routeGroup(entry.href, mechanics), entry.group);
      assert.equal(mechanics.filter(section => section.group === entry.group).length, entry.count);
      assert.ok(entry.href.startsWith(`#/sistema/${system.id}/mecanica/categoria/`));
    }
  }
});

test('cobertura dos índices mantém clãs, Tradições e famílias distintas de Changeling', () => {
  const counts = id => wikiDirectories(systems.find(system => system.id === id)).map(entry => entry.count);
  assert.deepEqual(counts('vampiro'), [14, 7, 1]);
  assert.deepEqual(counts('mago'), [9]);
  assert.deepEqual(counts('changeling'), [13, 8, 13, 4, 6, 10, 19, 7, 12]);
  assert.deepEqual(counts('cacador'), []);
});
