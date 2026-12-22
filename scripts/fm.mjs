import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

try {
  const envText = readFileSync(join(root, '.env'), 'utf8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const key = trimmed.slice(0, trimmed.indexOf('='));
    if (!(key in process.env)) process.env[key] = trimmed.slice(trimmed.indexOf('=') + 1);
  }
} catch {
  // Fără .env rămân variabilele deja setate.
}

export async function fm(path, options = {}) {
  const key = process.env.FLOWMANAGER_API_KEY || '';
  const point = process.env.FLOWMANAGER_POINT_ID || '';
  const base = (process.env.FLOWMANAGER_URL || 'https://flowmanager.ro/api').replace(/\/$/, '');
  if (!key || !point) throw new Error('FlowManager nu este configurat.');
  const url = new URL(base + path.split('?')[0]);
  const incoming = path.includes('?') ? new URLSearchParams(path.slice(path.indexOf('?') + 1)) : new URLSearchParams();
  for (const [name, value] of incoming) url.searchParams.set(name, value);
  if (!url.searchParams.get('point')) url.searchParams.set('point', point);
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify({ point, ...options.body }) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || 'FlowManager a refuzat cererea.');
  return data;
}
