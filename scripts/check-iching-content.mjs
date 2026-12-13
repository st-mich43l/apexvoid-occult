/** Compare trusted static migration content against the legacy React render. */
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const root = resolve('.'); const dir = mkdtempSync(join(tmpdir(), 'iching-parity-'));
const items = [['basic','BasicArticlePage'],['advanced','AdvancedArticlePage'],['mastery','MasteryArticlePage']];
const entry = `import React from 'react'; import {renderToStaticMarkup} from 'react-dom/server'; import {writeFileSync} from 'node:fs';\n${items.map(([id, name]) => `import ${id} from './src/components/iching/${name}';`).join('\n')}\n${items.map(([id]) => `writeFileSync(${JSON.stringify(join(dir, id+'.html'))},renderToStaticMarkup(React.createElement(${id})));`).join('\n')}`;
const norm = value => value.replace(/\s+/g, ' ').trim();
try {
 await build({stdin:{contents:entry,resolveDir:root,sourcefile:'iching-audit.tsx',loader:'tsx'},bundle:true,platform:'node',format:'cjs',packages:'external',jsx:'automatic',loader:{'.css':'empty'},outfile:join(dir,'render.cjs'),logLevel:'silent'});
 execFileSync(process.execPath,[join(dir,'render.cjs')],{env:{...process.env,NODE_PATH:join(root,'node_modules')}});
 for(const [id] of items){
  const legacy=new JSDOM(readFileSync(join(dir,id+'.html'),'utf8')).window.document;
  const current=JSON.parse(readFileSync(join(root,'apps/occult-next/src/lib/features/iching/content',id+'.json'),'utf8'));
  const sections=[...legacy.querySelectorAll('.iching-wrap > section')];
  if(sections.length!==current.sections.length) throw new Error(`${id}: section count differs`);
  for(let i=0;i<sections.length;i++){
   const source=sections[i]; const actual=new JSDOM(`<section>${current.sections[i].html}</section>`).window.document.querySelector('section');
   for (const el of actual.querySelectorAll('*')) {
    if (['script','iframe','object','embed','link','style'].includes(el.tagName.toLowerCase())) throw new Error(`${id} section ${i+1}: unsafe element`);
    for (const attr of el.attributes) if (/^on/i.test(attr.name) || /^(style|src|href)$/i.test(attr.name)) throw new Error(`${id} section ${i+1}: unsafe attribute`);
   }
   actual.querySelectorAll('caption[data-migration-label]').forEach(caption => caption.remove());
   if(norm(source.textContent)!==norm(actual.textContent)) throw new Error(`${id} section ${i+1}: text differs`);
   const sourceTables=[...source.querySelectorAll('table')].map(t=>norm(t.textContent));
   const actualTables=[...actual.querySelectorAll('table')].map(t=>norm(t.textContent));
   if(JSON.stringify(sourceTables)!==JSON.stringify(actualTables)) throw new Error(`${id} section ${i+1}: table content/order differs`);
   if(source.querySelectorAll('svg').length!==actual.querySelectorAll('svg').length) throw new Error(`${id} section ${i+1}: diagram count differs`);
  }
  if(norm(legacy.querySelector('.iching-sub')?.textContent??'')!==current.subtitle || norm(legacy.querySelector('.iching-footer')?.textContent??'')!==current.footer || norm(legacy.querySelector('.iching-header h1')?.textContent??'')!==current.originalHeading || norm(legacy.querySelector('.iching-tier')?.textContent??'')!==current.originalTier) throw new Error(`${id}: header/footer differs`);
  console.log(`${id}: ${sections.length} sections, ${legacy.querySelectorAll('table').length} tables and ${legacy.querySelectorAll('svg').length} diagrams match`);
 }
} finally { rmSync(dir,{recursive:true,force:true}); }
