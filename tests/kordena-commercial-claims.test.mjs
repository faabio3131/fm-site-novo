import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const products = readFileSync(new URL('../src/products.mjs', import.meta.url), 'utf8');
const copy = readFileSync(new URL('../src/copy.mjs', import.meta.url), 'utf8');
const kordena = products.slice(products.indexOf("slug: 'kordena'"), products.indexOf("slug: 'iron-fit'"));

test('Kordena: trial de 15 dias, sem promessa de ativação online imediata', () => {
  assert.match(kordena, /trial: \{ days: 15/);
  assert.match(kordena, /status: 'launching', signupUrl: null/);
  assert.match(kordena, /Ativação online em preparação/);
});

test('Kordena: preços publicados são os planos reais', () => {
  for (const price of ['R$ 199/mês', 'R$ 299/mês', 'R$ 499/mês', 'R$ 899/mês']) {
    assert.ok(kordena.includes(price), price);
  }
});

test('Kordena: iFood/99Food e fiscal aparecem em homologação, não como ativos', () => {
  assert.match(kordena, /iFood e 99Food em homologação/);
  assert.match(kordena, /'Em homologação', \['ifood', '99Food'\]/);
  assert.match(kordena, /Fiscal integrado · em homologação/);
  assert.doesNotMatch(kordena + copy, /integração com iFood e 99Food —|integração com iFood e 99Food\./);
  assert.doesNotMatch(kordena, /trabalha integrado ao Kordena/);
});
