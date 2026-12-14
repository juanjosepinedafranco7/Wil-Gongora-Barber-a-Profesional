const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'appointments.sqlite'));
db.exec(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL,
  location_type TEXT NOT NULL DEFAULT 'domicilio',
  service_name TEXT NOT NULL,
  duration INTEGER NOT NULL,
  date TEXT NOT NULL,
  start_minute INTEGER NOT NULL,
  end_minute INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  municipality TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS appointments_date_idx ON appointments(date, status);`);
try { db.exec("ALTER TABLE appointments ADD COLUMN location_type TEXT NOT NULL DEFAULT 'domicilio'"); } catch (error) { if (!error.message.includes('duplicate column')) throw error; }

const SHOP_ADDRESS = 'Carrera 15 número 22 norte, local 5 - 2, barbería Dubai Style, Armenia, Quindío';
const SERVICES = {
  corte: { name: 'Corte de cabello', duration: 45 },
  barba: { name: 'Arreglo de barba', duration: 30 },
  'corte-barba': { name: 'Corte + Barba', duration: 60 },
  otro: { name: 'Otro servicio', duration: 45 }
};
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const send = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': 'same-origin', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(data)); };
const validDate = value => { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const parsed = new Date(`${value}T12:00:00Z`); return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0,10) === value; };
const localToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const maxBookingDate = () => { const d = new Date(`${localToday()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 30); return d.toISOString().slice(0,10); };
const openingHours = date => { const day = new Date(`${date}T12:00:00-05:00`).getUTCDay(); return day === 0 ? [10,15] : day === 6 ? [9,18] : [9,20]; };
const readBody = req => new Promise((resolve, reject) => {
  let body = ''; req.on('data', chunk => { body += chunk; if (body.length > 16000) { reject(new Error('PAYLOAD_TOO_LARGE')); req.destroy(); } });
  req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('INVALID_JSON')); } }); req.on('error', reject);
});
const fields = ['name','phone','email','address','neighborhood','municipio','reference'];
const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return res.end(); }
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true });
  if (req.method === 'GET' && url.pathname === '/api/availability') {
    const date = url.searchParams.get('date');
    if (!validDate(date) || date < localToday() || date > maxBookingDate()) return send(res, 400, { error: 'Fecha fuera del rango de agenda.' });
    const [open, close] = openingHours(date);
    const dayBookings = db.prepare("SELECT start_minute, end_minute FROM appointments WHERE date = ? AND (status = 'confirmed' OR (status = 'pending' AND created_at >= datetime('now','-30 minutes')))").all(date);
    const busyHours = [];
    for (let hour = open; hour < close; hour++) {
      const start = hour * 60; const end = start + 60;
      if (dayBookings.some(b => start < b.end_minute && end > b.start_minute)) busyHours.push(hour);
    }
    return send(res, 200, { date, busyHours, opening: { start: open, end: close } });
  }
  if (req.method === 'POST' && url.pathname === '/api/bookings') {
    let input;
    try { input = await readBody(req); } catch (err) { return send(res, err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: 'No se pudo leer la solicitud.' }); }
    const service = SERVICES[input.serviceId];
    const date = input.date;
    const hour = Number(input.hour);
    if (!service || !validDate(date) || !Number.isInteger(hour) || date < localToday() || date > maxBookingDate()) return send(res, 400, { error: 'Servicio, fecha u horario inválido.' });
    const [open, close] = openingHours(date);
    const start = hour * 60; const end = start + service.duration;
    if (hour < open || start + 60 > close || (date === localToday() && hour <= Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', hour: '2-digit', hourCycle: 'h23' }).format(new Date())))) return send(res, 400, { error: 'Ese horario está fuera de la jornada o ya pasó.' });
    const locationType = input.locationType === 'barberia' ? 'barberia' : input.locationType === 'domicilio' ? 'domicilio' : null;
    if (!locationType) return send(res, 400, { error: 'Selecciona dónde será la cita.' });
    const customer = Object.fromEntries(fields.map(key => [key, clean(input[key], key === 'reference' ? 300 : 180)]));
    if (locationType === 'barberia') Object.assign(customer, { address: SHOP_ADDRESS, neighborhood: 'Dubai Style', municipio: 'Armenia', reference: '' });
    customer.name = clean(input.name, 100); customer.phone = clean(input.phone, 25); customer.email = clean(input.email, 150);
    if (!customer.name || !/^\+?[0-9 ()-]{7,25}$/.test(customer.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) || (locationType === 'domicilio' && (!customer.address || !customer.neighborhood || !customer.municipio))) return send(res, 400, { error: 'Revisa los datos del formulario.' });
    const id = randomUUID();
    try {
      db.exec('BEGIN IMMEDIATE');
      const conflict = db.prepare("SELECT 1 FROM appointments WHERE date = ? AND (status = 'confirmed' OR (status = 'pending' AND created_at >= datetime('now','-30 minutes'))) AND ? < end_minute AND ? > start_minute LIMIT 1").get(date, start, end);
      if (conflict) { db.exec('ROLLBACK'); return send(res, 409, { error: 'Ese horario acaba de ser reservado. Selecciona otro.' }); }
      db.prepare(`INSERT INTO appointments (id, service_id, location_type, service_name, duration, date, start_minute, end_minute, customer_name, phone, email, address, neighborhood, municipality, reference)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, input.serviceId, locationType, service.name, service.duration, date, start, end, customer.name, customer.phone, customer.email, customer.address, customer.neighborhood, customer.municipio, customer.reference);
      db.exec('COMMIT');
      return send(res, 201, { id, status: 'pending', service, date, hour, locationType, customer });
    } catch (error) { try { db.exec('ROLLBACK'); } catch {} console.error('booking error:', error.message); return send(res, 500, { error: 'No fue posible guardar la cita. Intenta de nuevo.' }); }
  }
  if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Ruta no encontrada.' });

  const requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const file = path.resolve(ROOT, `.${requested}`);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, 'index.html')) return send(res, 403, { error: 'Acceso denegado.' });
  fs.readFile(file, (error, content) => {
    if (error) { res.writeHead(404); return res.end('No encontrado'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' }); res.end(content);
  });
});
server.listen(PORT, '0.0.0.0', () => console.log(`Will Góngora Barbería disponible en el puerto ${PORT}`));
process.on('SIGINT', () => { db.close(); server.close(() => process.exit(0)); });
process.on('SIGTERM', () => { db.close(); server.close(() => process.exit(0)); });
