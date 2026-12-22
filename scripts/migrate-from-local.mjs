/**
 * Mută datele din baza locală dune_operational în FlowManager.
 * Rulează o singură dată, cât timp Mongo local mai există.
 */
import { MongoClient } from 'mongodb';
import { fm } from './fm.mjs';

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
await client.connect();
const db = client.db(process.env.MONGODB_DB || 'dune_operational');

let profiles = 0;
for (const row of await db.collection('profiles').find({}).toArray()) {
  await fm('/partner/v1/dune/profile/import', {
    method: 'POST',
    body: {
      employeeId: row.employeeId,
      name: row.name || '',
      salt: row.salt || '',
      digest: row.digest || '',
      activation: row.activation || '',
      until: row.until || 0,
      attempts: row.attempts || 0,
    },
  });
  profiles += 1;
}

let roles = 0;
for (const row of await db.collection('roles').find({}).toArray()) {
  await fm('/partner/v1/dune/roles', { method: 'POST', body: { employeeId: row.employeeId, role: row.role === 'manager' ? 'manager' : 'staff' } });
  roles += 1;
}

const existingReports = new Set(((await fm('/partner/v1/dune/reports?manager=1')) || []).map((row) => row._id));
let reports = 0;
for (const row of await db.collection('reports').find({}).toArray()) {
  if (existingReports.has(String(row._id))) continue;
  await fm('/partner/v1/dune/reports', {
    method: 'POST',
    body: {
      id: String(row._id),
      time: row.time,
      cat: row.cat,
      title: row.title,
      notes: row.notes || '',
      qty: row.qty || '',
      urgent: row.urgent ? 1 : 0,
      routine: row.routine ? 1 : 0,
      status: row.status,
      authorId: row.authorId || '',
      author: row.author || '',
      performedBy: row.performedBy || '',
      updatedBy: row.updatedBy || '',
    },
  });
  reports += 1;
}

const existingNotices = new Set(((await fm('/partner/v1/dune/notices?manager=1')) || []).map((row) => row._id));
let notices = 0;
for (const row of await db.collection('notices').find({}).toArray()) {
  if (!existingNotices.has(String(row._id))) {
    await fm('/partner/v1/dune/notices', {
      method: 'POST',
      body: { id: String(row._id), title: row.title, body: row.body, author: row.author || '', time: row.time },
    });
    notices += 1;
  }
}

let receipts = 0;
for (const row of await db.collection('receipts').find({}).toArray()) {
  await fm('/partner/v1/dune/notices', {
    method: 'POST',
    body: { notice: row.notice, employeeId: row.employeeId, name: row.name || '' },
  });
  receipts += 1;
}

const hosts = ['Victor', 'Cristina', 'Radu'];
function hostName(value) {
  const first = String(value || '').trim().split(/\s+/)[0] || '';
  return hosts.includes(first) ? first : String(value || '');
}

let purchases = 0;
for (const row of await db.collection('purchases').find({}).toArray()) {
  if (row.kind === 'protocol') {
    await fm('/partner/v1/dune/protocol', {
      method: 'POST',
      body: {
        id: String(row._id),
        status: row.status || 'protocol',
        date: row.date,
        created: row.created,
        product: row.product,
        qty: Number(row.qty),
        unit: Number(row.unit) || 0,
        authorId: row.authorId || '',
        author: row.author || '',
        person: hostName(row.person),
      },
    });
    purchases += 1;
  } else if (row.billId) {
    await fm('/partner/v1/dune/consumption-marks', {
      method: 'POST',
      body: { billId: row.billId, paid: row.status === 'paid', markedBy: row.markedBy || '' },
    });
    purchases += 1;
  }
}

console.log(`Mutare: ${profiles} profiluri, ${roles} roluri, ${reports} rapoarte, ${notices} prelucrări, ${receipts} confirmări, ${purchases} înregistrări consum/protocol.`);
await client.close();
