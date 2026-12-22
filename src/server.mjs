import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
try {
  const envText = await readFile(join(root, '.env'), 'utf8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const key = trimmed.slice(0, trimmed.indexOf('='));
    const value = trimmed.slice(trimmed.indexOf('=') + 1);
    if (!(key in process.env)) process.env[key] = value;
  }
} catch {
  // Fără .env, rămân variabilele deja setate pe server.
}
const port = Number(process.env.PORT || 4177);
const bindHost = process.env.BIND_HOST || '127.0.0.1';
const point = process.env.FLOWMANAGER_POINT_ID || '';
const owners = new Set(String(process.env.DUNE_OWNER_IDS || '').split(',').map((id) => id.trim()).filter(Boolean));

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/svg+xml' };

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function cookie(req) {
  const raw = req.headers.cookie || '';
  const hit = raw.split(';').map((part) => part.trim()).find((part) => part.startsWith('dune='));
  return hit ? decodeURIComponent(hit.slice(5)) : '';
}

function cookieSecure(req) {
  return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' ? '; Secure' : '';
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function fm(path, options = {}) {
  const key = process.env.FLOWMANAGER_API_KEY || '';
  const base = (process.env.FLOWMANAGER_URL || 'https://flowmanager.ro/api').replace(/\/$/, '');
  if (!key || !point) throw Object.assign(new Error('FlowManager nu este configurat pe server.'), { status: 503 });
  const url = new URL(base + path.split('?')[0]);
  const incoming = path.includes('?') ? new URLSearchParams(path.slice(path.indexOf('?') + 1)) : new URLSearchParams();
  for (const [name, value] of incoming) url.searchParams.set(name, value);
  if (!url.searchParams.get('point')) url.searchParams.set('point', point);
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify({ point, ...options.body }) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.message || data.error || 'FlowManager a refuzat cererea.'), { status: response.status });
  return data;
}

async function roster() {
  const data = await fm('/partner/v1/staff/roster');
  return data.people || [];
}

async function rolesMap() {
  const data = await fm('/partner/v1/dune/roles');
  return new Map((data.roles || []).map((row) => [row.employeeId, row.role]));
}

async function roleOf(employeeId) {
  if (owners.has(employeeId)) return 'owner';
  const map = await rolesMap();
  return map.get(employeeId) === 'manager' ? 'manager' : 'staff';
}

async function sessionOf(req) {
  const id = cookie(req);
  if (!id) return null;
  try {
    const grant = await fm('/partner/v1/dune/resume', { method: 'POST', body: { session: id } });
    return { id: grant.id, name: grant.name, role: await roleOf(grant.id), session: id };
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

function manager(session) {
  return session.role === 'owner' || session.role === 'manager';
}

async function handleApi(req, res, url) {
  const session = await sessionOf(req);

  if (url.pathname === '/api/team' && req.method === 'GET') {
    const people = await roster();
    const map = await rolesMap();
    return json(res, 200, { members: people.map((person) => ({ id: person.id, name: person.name, position: person.position?.name || '', role: owners.has(person.id) ? 'owner' : map.get(person.id) === 'manager' ? 'manager' : 'staff' })) });
  }

  if (url.pathname === '/api/team' && req.method === 'POST') {
    const body = await readBody(req);
    if (body.action === 'exit') {
      const id = cookie(req);
      if (id) await fm('/partner/v1/dune/exit', { method: 'POST', body: { session: id } }).catch(() => ({}));
      res.writeHead(200, { 'Set-Cookie': `dune=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${cookieSecure(req)}`, 'Content-Type': 'application/json' });
      return res.end('{}');
    }
    if (body.action === 'resume') {
      if (!session) return json(res, 401, {});
      return json(res, 200, { id: session.id, name: session.name, role: session.role });
    }
    if (body.action === 'role') {
      if (!session || session.role !== 'owner') return json(res, 403, { error: 'Doar proprietarul schimbă rolul.' });
      if (!['manager', 'staff'].includes(body.role)) return json(res, 400, { error: 'Rol invalid.' });
      await fm('/partner/v1/dune/roles', { method: 'POST', body: { employeeId: body.employeeId, role: body.role } });
      return json(res, 200, { ok: true });
    }
    const people = await roster();
    const person = people.find((row) => row.id === body.employeeId);
    if (!person) return json(res, 403, { error: 'Profil invalid.' });
    if (body.action === 'status') {
      const status = await fm(`/partner/v1/dune/profile?employeeId=${encodeURIComponent(person.id)}`);
      return json(res, 200, { ready: Boolean(status.ready), open: Boolean(status.open) });
    }
    if (body.action === 'activate') {
      const status = await fm(`/partner/v1/dune/profile?employeeId=${encodeURIComponent(person.id)}`);
      const bootstrap = !status.anyReady && owners.has(person.id);
      if (!bootstrap && (!session || session.role !== 'owner')) return json(res, 403, { error: 'Doar proprietarul activează.' });
      const result = await fm('/partner/v1/dune/activate', { method: 'POST', body: { employeeId: person.id, name: person.name } });
      return json(res, 200, { code: result.code, name: result.name });
    }
    const logged = await fm('/partner/v1/dune/login', { method: 'POST', body: { employeeId: person.id, name: person.name, pin: body.pin, activation: body.activation } });
    res.writeHead(200, {
      'Set-Cookie': `dune=${logged.session}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${12 * 60 * 60}${cookieSecure(req)}`,
      'Content-Type': 'application/json',
    });
    return res.end(JSON.stringify({ id: person.id, name: person.name, role: await roleOf(person.id) }));
  }

  if (!session) return json(res, 401, {});

  if (url.pathname.startsWith('/api/flow/')) {
    if (req.method !== 'GET') return json(res, 405, { error: 'Proxy-ul acceptă doar citire.' });
    const path = url.pathname.slice('/api/flow'.length);
    const open = new Set([
      '/partner/v1/menu',
      '/partner/v1/staff/roster',
      '/partner/v1/staff/schedule',
      '/partner/v1/staff/attendance',
      '/partner/v1/staff/today',
      '/partner/v1/staff/checkins',
    ]);
    const money = new Set([
      '/partner/v1/orders/summary',
      '/partner/v1/orders',
      '/partner/v1/reports',
      '/partner/v1/reports/products',
      '/partner/v1/reports/departments',
      '/partner/v1/stock/low',
      '/partner/v1/stock/ingredients',
      '/partner/v1/daily-stock',
      '/partner/v1/cash',
      '/partner/v1/staff-consumption',
    ]);
    if (!open.has(path) && !money.has(path)) return json(res, 403, { error: 'Calea nu este permisă.' });
    if (money.has(path) && !manager(session)) return json(res, 403, { error: 'Panoul de cifre este pentru manager.' });
    const query = new URLSearchParams(url.searchParams);
    query.set('point', point);
    const data = await fm(`${path}?${query.toString()}`);
    return json(res, 200, data);
  }

  if (url.pathname === '/api/reports' && req.method === 'GET') {
    const rows = await fm(`/partner/v1/dune/reports?manager=${manager(session) ? '1' : '0'}&employeeId=${encodeURIComponent(session.id)}`);
    return json(res, 200, rows);
  }
  if (url.pathname === '/api/reports' && req.method === 'POST') {
    const body = await readBody(req);
    const row = await fm('/partner/v1/dune/reports', { method: 'POST', body: { ...body, authorId: session.id, author: session.name } });
    return json(res, 200, row);
  }
  if (url.pathname === '/api/reports' && req.method === 'PATCH') {
    if (!manager(session)) return json(res, 403, {});
    const body = await readBody(req);
    await fm('/partner/v1/dune/reports', { method: 'PATCH', body: { id: body.id, status: body.status, updatedBy: session.name } });
    return json(res, 200, { ok: true });
  }

  if (url.pathname === '/api/shifts' && req.method === 'GET') {
    const start = url.searchParams.get('start') || '';
    const endDate = new Date(`${start}T12:00:00Z`);
    endDate.setUTCDate(endDate.getUTCDate() + 6);
    const end = endDate.toISOString().slice(0, 10);
    const [schedule, attendance, people] = await Promise.all([
      fm(`/partner/v1/staff/schedule?from=${start}&to=${end}`),
      fm(`/partner/v1/staff/attendance?from=${start}&to=${end}`).catch(() => ({ rows: [], working: [] })),
      roster(),
    ]);
    const ids = new Map(people.map((person) => [person.name, person.id]));
    const clock = (value) => {
      if (!value) return '';
      if (/^\d{2}:\d{2}$/.test(value)) return value;
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
    };
    const days = (schedule.days || []).map((day) => ({
      ...day,
      shifts: (day.shifts || []).map((shift) => ({
        ...shift,
        employeeId: shift.employeeId || ids.get(shift.name) || '',
        start: clock(shift.start),
        end: clock(shift.end),
      })),
    }));
    return json(res, 200, { days, attendance: attendance.rows || [], working: attendance.working || [] });
  }
  if (url.pathname === '/api/shifts' && req.method === 'POST') {
    if (!manager(session)) return json(res, 403, { error: 'Doar managerul schimbă tura.' });
    const body = await readBody(req);
    const saved = await fm('/partner/v1/staff/schedule', { method: 'PUT', body: { ...body, point } });
    return json(res, 200, saved);
  }

  if (url.pathname === '/api/menu' && req.method === 'GET') {
    const menu = await fm('/partner/v1/menu');
    const products = (menu.products || []).filter((item) => item.available !== false).flatMap((item) => [item.name, ...(item.subProducts || []).filter((sub) => sub.available !== false).map((sub) => `${item.name} · ${sub.name}`)]).filter((name) => typeof name === 'string' && name.trim() && name.length <= 100);
    return json(res, 200, { products: [...new Set(products)] });
  }

  if (url.pathname === '/api/consumption' && req.method === 'GET') {
    const month = url.searchParams.get('month') || '';
    if (!/^\d{4}-\d{2}$/.test(month)) return json(res, 400, {});
    const from = `${month}-01`;
    const to = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).toISOString().slice(0, 10);
    const data = await fm(`/partner/v1/staff-consumption?from=${from}&to=${to}`);
    const bills = data.bills || [];
    const marks = await fm(`/partner/v1/dune/consumption-marks?billIds=${encodeURIComponent(bills.map((bill) => bill.id).join(','))}`);
    const paid = new Map((marks.marks || []).map((row) => [row.billId, row]));
    const visible = bills.filter((bill) => session.role === 'owner' || bill.employeeId === session.id || bill.name === session.name);
    return json(res, 200, visible.map((bill) => ({ ...bill, paid: paid.get(bill.id)?.status === 'paid', markedBy: paid.get(bill.id)?.markedBy || '' })));
  }
  if (url.pathname === '/api/consumption' && req.method === 'POST') {
    if (session.role !== 'owner') return json(res, 403, {});
    const body = await readBody(req);
    if (typeof body.billId !== 'string') return json(res, 400, {});
    await fm('/partner/v1/dune/consumption-marks', { method: 'POST', body: { billId: body.billId, paid: Boolean(body.paid), markedBy: session.name } });
    return json(res, 200, { ok: true });
  }

  if (url.pathname === '/api/protocol' && req.method === 'GET') {
    const month = url.searchParams.get('month') || '';
    const rows = await fm(`/partner/v1/dune/protocol?month=${encodeURIComponent(month)}&owner=${session.role === 'owner' ? '1' : '0'}&employeeId=${encodeURIComponent(session.id)}`);
    return json(res, 200, rows);
  }
  if (url.pathname === '/api/protocol' && req.method === 'POST') {
    const body = await readBody(req);
    await fm('/partner/v1/dune/protocol', { method: 'POST', body: { ...body, authorId: session.id, author: session.name } });
    return json(res, 200, { ok: true });
  }
  if (url.pathname === '/api/protocol' && req.method === 'PATCH') {
    if (session.role !== 'owner') return json(res, 403, {});
    const body = await readBody(req);
    await fm('/partner/v1/dune/protocol', { method: 'PATCH', body: { ...body, verifiedBy: session.name } });
    return json(res, 200, { ok: true });
  }

  if (url.pathname === '/api/notices' && req.method === 'GET') {
    const rows = await fm(`/partner/v1/dune/notices?manager=${manager(session) ? '1' : '0'}&employeeId=${encodeURIComponent(session.id)}`);
    return json(res, 200, rows);
  }
  if (url.pathname === '/api/notices' && req.method === 'POST') {
    const body = await readBody(req);
    if (body.notice) {
      await fm('/partner/v1/dune/notices', { method: 'POST', body: { notice: body.notice, employeeId: session.id, name: session.name } });
      return json(res, 200, { ok: true });
    }
    if (!manager(session)) return json(res, 403, {});
    await fm('/partner/v1/dune/notices', { method: 'POST', body: { title: body.title, body: body.body, author: session.name } });
    return json(res, 200, { ok: true });
  }

  if (url.pathname === '/api/roles' && req.method === 'GET') {
    if (session.role !== 'owner') return json(res, 403, {});
    const people = await roster();
    const map = await rolesMap();
    return json(res, 200, people.map((person) => ({ id: person.id, name: person.name, role: owners.has(person.id) ? 'owner' : map.get(person.id) || 'staff' })));
  }

  return json(res, 404, {});
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    const file = url.pathname === '/' ? '/index.html' : url.pathname;
    if (file.includes('..')) return json(res, 400, {});
    const body = await readFile(join(root, 'public', file));
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch (error) {
    const status = error.status || (error.code === 'ENOENT' ? 404 : 500);
    json(res, status, { error: error.message || 'Eroare.' });
  }
});

server.listen(port, bindHost, () => {
  console.log(`Dune operațional pe http://${bindHost}:${port}`);
});
