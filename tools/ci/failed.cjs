#!/usr/bin/env node
/* 18-dic-2026: resumen legible de un archivo de resultados de tools/t27/tools.cjs o tools/t28/t28.cjs para el log del workflow.
   Imprime navegador, aprobadas, falladas y una línea por prueba fallada (nombre y primer detalle). Nunca falla el paso:
   el código de salida lo pone la prueba, no este resumen. Uso: node tools/ci/failed.cjs result.json */
'use strict';
const fs = require('fs');
const file = process.argv[2] || 'result.json';
let d = null;
try { d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(file + ': sin resultados legibles (' + String(e.message).slice(0, 120) + ')'); process.exit(0); }
const list = Array.isArray(d) ? d : d.res || d.checks || d.results || [];
const bad = list.filter((x) => x && !(x.ok || x.pass));
console.log(`${file}: ${d.browser || ''} ${list.length} pruebas, ${list.length - bad.length} bien, ${bad.length} mal`);
for (const x of bad) {
  const info = x.info === undefined ? '' : typeof x.info === 'string' ? x.info : JSON.stringify(x.info);
  console.log('FAIL ' + String(x.name || x.test || '?').slice(0, 120) + (info ? ' | ' + info.slice(0, 400) : ''));
}
if (process.env.GITHUB_STEP_SUMMARY && bad.length) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n**${file} (${d.browser || ''}): ${bad.length} de ${list.length} mal**\n\n` + bad.slice(0, 40).map((x) => '- ' + String(x.name || x.test || '?').slice(0, 120)).join('\n') + '\n');
}
