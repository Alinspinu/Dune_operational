/**
 * Trimite prelucrările din seed/notices.json în FlowManager.
 * Un id deja existent nu se dublează.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fm, root } from './fm.mjs';

const rows = JSON.parse(readFileSync(join(root, 'seed/notices.json'), 'utf8'));
let inserted = 0;
let kept = 0;
for (const row of rows) {
  const result = await fm('/partner/v1/dune/notices', {
    method: 'POST',
    body: { id: row.id, title: row.title, body: row.body, author: row.author, time: row.time },
  });
  if (result.kept) kept += 1;
  else inserted += 1;
}
console.log(`Prelucrări: ${inserted} adăugate, ${kept} deja existente.`);
