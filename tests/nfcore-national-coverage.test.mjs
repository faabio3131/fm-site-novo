import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderNFCoreCoverage} from '../src/nfcore-coverage.mjs';
const data = JSON.parse(fs.readFileSync(new URL('../src/nfcore-coverage.json', import.meta.url), 'utf8'));
const page = fs.readFileSync(new URL('../docs/produtos/nfcore.html', import.meta.url), 'utf8');
test('national coverage includes all 298 unique codes, 27 UFs and correct documentary statuses', () => {
  const rows = data.municipalities;
  assert.equal(data.is_runtime_authority, false); assert.equal(data.groups, 38);
  assert.equal(rows.length, 298); assert.equal(new Set(rows.map(m => m.ibge)).size, 298); assert.equal(new Set(rows.map(m => m.uf)).size, 27);
  assert.deepEqual(Object.fromEntries(['docs_audited','docs_ready_audit_pending','requires_br_network_check'].map(s => [s, rows.filter(m => m.document_status === s).length])), {docs_audited:128,docs_ready_audit_pending:116,requires_br_network_check:54});
  assert.equal(rows.filter(m=>m.uf==='SP').length,23); assert.equal(rows.filter(m=>m.uf==='MG').length,20);
  const html = renderNFCoreCoverage();
  for (const output of [html,page]) {
    const entries = [...output.matchAll(/data-ibge="(\d{7})" data-status="([a-z_]+)"/g)].map(m=>[m[1],m[2]]);
    assert.deepEqual(entries, rows.map(m=>[m.ibge,m.document_status]));
    assert.match(output,/Nenhuma cidade listada é automaticamente homologada em produção/);
    assert.match(output,/não abrange todos os municípios do Brasil/);
  }
  assert.match(page,/href="#cobertura"/);
  assert.match(page,/https:\/\/nfcore\.com\.br\/#cobertura/);
});
