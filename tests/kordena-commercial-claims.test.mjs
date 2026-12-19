import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const products = readFileSync(new URL('../src/products.mjs', import.meta.url), 'utf8');
const copy = readFileSync(new URL('../src/copy.mjs', import.meta.url), 'utf8');
const kordena = products.slice(products.indexOf("slug: 'kordena'"), products.indexOf("slug: 'iron-fit'"));

test('Kordena: assinatura pela Cakto, sem texto de ativação em preparação', () => {
  assert.match(kordena, /status: 'selling', signupUrl: null/);
  assert.match(kordena, /conta do Kordena é criada na compra/);
  assert.doesNotMatch(kordena + copy, /ativação online em preparação|liberada no lançamento/i);
  for (const c of ['n8grt9w', 'aqkvjvt', 'ghrmcu9_1459906', '357tmsj_1459915', 'bg83u66', 'rotbyva', 'sdzw7nd', '34o3muy']) {
    assert.ok(kordena.includes(`https://pay.cakto.com.br/${c}`), c);
  }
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
