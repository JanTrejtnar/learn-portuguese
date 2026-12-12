import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conjugate } from '../src/lib/conjugation.ts';
import { allWords } from '../src/content/index.ts';
import type { Word } from '../src/types.ts';

const v = (pt: string): Word => ({ id: 'x', pt, cs: 'x', pos: 'verb' });
const tense = (pt: string, id: string) => conjugate(v(pt))!.tenses.find((t) => t.id === id)!;
const forms = (pt: string, id = 'present') => tense(pt, id).rows.map((r) => r.form);

test('pravidelná slovesa -ar / -er / -ir', () => {
  assert.deepEqual(forms('falar'), ['falo', 'falas', 'fala', 'falamos', 'falam']);
  assert.deepEqual(forms('comer'), ['como', 'comes', 'come', 'comemos', 'comem']);
  assert.deepEqual(forms('partir'), ['parto', 'partes', 'parte', 'partimos', 'partem']);
});

test('nepravidelná, zvratná a se předložkou', () => {
  assert.deepEqual(forms('ser'), ['sou', 'és', 'é', 'somos', 'são']);
  assert.deepEqual(forms('levantar-se'), ['levanto-me', 'levantas-te', 'levanta-se', 'levantamo-nos', 'levantam-se']);
  assert.deepEqual(forms('gostar de'), ['gosto de', 'gostas de', 'gosta de', 'gostamos de', 'gostam de']);
  assert.equal(tense('ser', 'present').regular, false);
});

test('tvary (foi, falarei) a ne-slovesa se nečasují; všechny infinitivy v obsahu ano', () => {
  assert.equal(conjugate(v('foi')), null);
  assert.equal(conjugate(v('falarei')), null);
  assert.equal(conjugate({ id: 'y', pt: 'casa', cs: 'dům', pos: 'noun' }), null);
  const missing = allWords().filter((w) => w.pos === 'verb' && /(ar|er|ir)(-se)?( (de|a))?$/.test(w.pt) && !conjugate(w)).map((w) => w.pt);
  assert.deepEqual(missing, []);
});

test('minulý čas: perfeito (pravidelné, pravopis, nepravidelné) a imperfeito', () => {
  assert.deepEqual(forms('falar', 'perfect'), ['falei', 'falaste', 'falou', 'falámos', 'falaram']);
  assert.deepEqual(forms('comer', 'perfect'), ['comi', 'comeste', 'comeu', 'comemos', 'comeram']);
  assert.deepEqual(forms('partir', 'perfect'), ['parti', 'partiste', 'partiu', 'partimos', 'partiram']);
  assert.equal(forms('chegar', 'perfect')[0], 'cheguei');
  assert.equal(forms('tocar', 'perfect')[0], 'toquei');
  assert.equal(forms('dançar', 'perfect')[0], 'dancei');
  assert.deepEqual(forms('ir', 'perfect'), forms('ser', 'perfect'));
  assert.deepEqual(forms('fazer', 'perfect'), ['fiz', 'fizeste', 'fez', 'fizemos', 'fizeram']);
  assert.deepEqual(forms('falar', 'imperfect'), ['falava', 'falavas', 'falava', 'falávamos', 'falavam']);
  assert.deepEqual(forms('partir', 'imperfect'), ['partia', 'partias', 'partia', 'partíamos', 'partiam']);
  assert.deepEqual(forms('ser', 'imperfect'), ['era', 'eras', 'era', 'éramos', 'eram']);
  assert.equal(forms('levantar-se', 'perfect')[3], 'levantámo-nos');
  assert.equal(forms('levantar-se', 'imperfect')[3], 'levantávamo-nos');
});

test('budoucí čas: infinitiv + koncovky, nepravidelné kmeny, zvratná s vloženým zájmenem', () => {
  assert.deepEqual(forms('falar', 'future'), ['falarei', 'falarás', 'falará', 'falaremos', 'falarão']);
  assert.deepEqual(forms('fazer', 'future'), ['farei', 'farás', 'fará', 'faremos', 'farão']);
  assert.equal(forms('dizer', 'future')[0], 'direi');
  assert.equal(forms('ser', 'future')[0], 'serei');
  assert.deepEqual(forms('levantar-se', 'future'), ['levantar-me-ei', 'levantar-te-ás', 'levantar-se-á', 'levantar-nos-emos', 'levantar-se-ão']);
  assert.equal(forms('gostar de', 'future')[0], 'gostarei de');
});

test('slovesa jen ve 3. osobě', () => {
  assert.deepEqual(forms('acontecer'), ['acontece', 'acontecem']);
});
