import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conjugate } from '../src/lib/conjugation.ts';
import { allWords } from '../src/content/index.ts';
import type { Word } from '../src/types.ts';

const v = (pt: string): Word => ({ id: 'x', pt, cs: 'x', pos: 'verb' });
const forms = (pt: string) => conjugate(v(pt))!.rows.map((r) => r.form);

test('pravidelná slovesa -ar / -er / -ir', () => {
  assert.deepEqual(forms('falar'), ['falo', 'falas', 'fala', 'falamos', 'falam']);
  assert.deepEqual(forms('comer'), ['como', 'comes', 'come', 'comemos', 'comem']);
  assert.deepEqual(forms('partir'), ['parto', 'partes', 'parte', 'partimos', 'partem']);
});

test('nepravidelná, zvratná a se předložkou', () => {
  assert.deepEqual(forms('ser'), ['sou', 'és', 'é', 'somos', 'são']);
  assert.deepEqual(forms('levantar-se'), ['levanto-me', 'levantas-te', 'levanta-se', 'levantamo-nos', 'levantam-se']);
  assert.deepEqual(forms('gostar de'), ['gosto de', 'gostas de', 'gosta de', 'gostamos de', 'gostam de']);
  assert.equal(conjugate(v('ser'))!.regular, false);
});

test('tvary (foi, falarei) a ne-slovesa se nečasují; všechny infinitivy v obsahu ano', () => {
  assert.equal(conjugate(v('foi')), null);
  assert.equal(conjugate(v('falarei')), null);
  assert.equal(conjugate({ id: 'y', pt: 'casa', cs: 'dům', pos: 'noun' }), null);
  const missing = allWords().filter((w) => w.pos === 'verb' && /(ar|er|ir)(-se)?( (de|a))?$/.test(w.pt) && !conjugate(w)).map((w) => w.pt);
  assert.deepEqual(missing, []);
});
