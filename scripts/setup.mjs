/**
 * Pregătește și pornește Dune Operațional pe calculatorul local.
 * Nu afișează cheia FlowManager. Nu mai pornește MongoDB local.
 *
 *   node scripts/setup.mjs
 *   node scripts/setup.mjs --start
 *   FLOWMANAGER_API_KEY=... node scripts/setup.mjs --start
 *   node scripts/setup.mjs --key-stdin --start
 */
import { spawn, spawnSync } from 'node:child_process';
import { createConnection } from 'node:net';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');
const examplePath = join(root, '.env.example');
const logDir = join(root, '.mongo-data');
const logPath = join(logDir, 'dune-local.log');
const start = process.argv.includes('--start');
const keyStdin = process.argv.includes('--key-stdin');

function say(text) {
  console.log(text);
}

function fail(text, code = 1) {
  console.error(text);
  process.exit(code);
}

function parseEnv(text) {
  const values = {};
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    values[trimmed.slice(0, trimmed.indexOf('='))] = trimmed.slice(trimmed.indexOf('=') + 1);
  }
  return values;
}

function writeEnv(values) {
  const order = ['PORT', 'FLOWMANAGER_URL', 'FLOWMANAGER_API_KEY', 'FLOWMANAGER_POINT_ID', 'DUNE_OWNER_IDS'];
  const lines = order.map((key) => `${key}=${values[key] ?? ''}`);
  writeFileSync(envPath, `${lines.join('\n')}\n`);
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = createConnection({ host: '127.0.0.1', port }, () => {
      socket.end();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
  });
}

async function waitForPort(port, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    if (await portOpen(port)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').trim();
}

async function ensureEnv() {
  if (!existsSync(examplePath)) fail('Lipsește .env.example.');
  const example = parseEnv(readFileSync(examplePath, 'utf8'));
  const current = existsSync(envPath) ? parseEnv(readFileSync(envPath, 'utf8')) : {};
  const values = { ...example, ...current };
  if (process.env.FLOWMANAGER_API_KEY) values.FLOWMANAGER_API_KEY = process.env.FLOWMANAGER_API_KEY.trim();
  if (keyStdin) {
    const incoming = await readStdin();
    if (incoming) values.FLOWMANAGER_API_KEY = incoming;
  }
  if (!values.DUNE_OWNER_IDS) values.DUNE_OWNER_IDS = example.DUNE_OWNER_IDS || '';
  writeEnv(values);
  if (!values.FLOWMANAGER_API_KEY) {
    fail('Lipsește cheia FlowManager. Alin i-o dă lui Victor. Pune cheia în .env sau trimite-o scriptului, fără să o afișezi.', 2);
  }
  if (!String(values.FLOWMANAGER_API_KEY).startsWith('fm_live_')) {
    fail('Cheia din .env nu arată ca o cheie FlowManager. Cere-i lui Victor cheia fm_live_ primită de la Alin.', 2);
  }
  say('Fișierul .env este pregătit.');
  return values;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status) fail(`Comanda ${command} ${args.join(' ')} a eșuat.`);
}

async function ensureApp(port) {
  if (await portOpen(port)) {
    say(`Aplicația rulează deja pe http://127.0.0.1:${port}`);
    return;
  }
  mkdirSync(logDir, { recursive: true });
  appendFileSync(logPath, `\n[${new Date().toISOString()}] start\n`);
  const child = spawn(process.execPath, ['src/server.mjs'], {
    cwd: root,
    detached: true,
    stdio: ['ignore', 'ignore', 'ignore'],
  });
  child.unref();
  if (!(await waitForPort(port))) fail('Aplicația nu a pornit. Verifică FlowManager și .env.');
  say(`Aplicația este pornită: http://127.0.0.1:${port}`);
}

const major = Number(process.versions.node.split('.')[0]);
if (major < 20) fail('Trebuie Node.js 20 sau mai nou.');

say('Pregătesc Dune Operațional.');
const env = await ensureEnv();
if (!existsSync(join(root, 'node_modules'))) run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install']);
else say('Pachetele sunt deja instalate.');
run(process.execPath, ['scripts/seed-notices.mjs']);
run(process.execPath, ['scripts/seed-history.mjs']);
if (start) await ensureApp(Number(env.PORT || 4177));
else say('Mediul este gata. Pornește cu: node scripts/setup.mjs --start');
