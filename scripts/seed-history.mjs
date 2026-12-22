/**
 * Trimite istoricul din seed/reports.json în FlowManager.
 * Un id deja existent nu se dublează.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fm, root } from './fm.mjs';

const rows = JSON.parse(readFileSync(join(root, 'seed/reports.json'), 'utf8'));
const before = await fm('/partner/v1/dune/reports?manager=1');
const known = new Set((Array.isArray(before) ? before : []).map((row) => row._id));
let inserted = 0;
let kept = 0;
for (const row of rows) {
  if (known.has(row.id)) {
    kept += 1;
    continue;
  }
  await fm('/partner/v1/dune/reports', {
    method: 'POST',
    body: {
      id: row.id,
      time: row.time,
      cat: row.cat,
      title: row.title,
      notes: row.notes || '',
      qty: row.qty || '',
      urgent: row.urgent ? 1 : 0,
      routine: row.routine ? 1 : 0,
      status: row.status,
      author: row.author || '',
      performedBy: row.performedBy || '',
      updatedBy: row.updatedBy || '',
    },
  });
  inserted += 1;
}
console.log(`Istoric: ${inserted} adăugate, ${kept} deja existente.`);
