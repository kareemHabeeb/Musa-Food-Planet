import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from '../src/data/initialMenu.js';
import { INITIAL_SETTINGS, DEMO_ADMIN_CREDENTIALS } from '../src/data/initialSettings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      menuItems: INITIAL_MENU_ITEMS,
      categories: INITIAL_CATEGORIES,
      orders: [],
      payments: [],
      students: [],
      settings: INITIAL_SETTINGS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: "Musa's Food Planet Node.js API" });
});

// Student Signup
app.post('/api/auth/signup', (req, res) => {
  const { name, phone, password, location } = req.body || {};
  const cleanPhone = (phone || '').replace(/[\s-]/g, '');

  if (!name?.trim() || !cleanPhone || !password) {
    return res.status(400).json({ error: 'Name, phone, and password are required.' });
  }

  const db = readDb();
  if (db.students.find((s) => s.phone === cleanPhone)) {
    return res.status(409).json({ error: 'A student account with this phone number already exists.' });
  }

  const newStudent = {
    id: `stu-${Date.now()}`,
    name: name.trim(),
    phone: cleanPhone,
    password,
    location: (location || '').trim(),
    createdAt: new Date().toISOString(),
  };

  db.students.push(newStudent);
  writeDb(db);

  const { password: _, ...safeStudent } = newStudent;
  res.status(201).json({ student: safeStudent });
});

// Student Login
app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body || {};
  const cleanPhone = (phone || '').replace(/[\s-]/g, '');

  const db = readDb();
  const student = db.students.find((s) => s.phone === cleanPhone && s.password === password);
  if (!student) {
    return res.status(401).json({ error: 'Invalid phone number or password.' });
  }

  const { password: _, ...safeStudent } = student;
  res.json({ student: safeStudent });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const cleanUser = (username || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (
    cleanUser === DEMO_ADMIN_CREDENTIALS.username.toLowerCase() &&
    cleanPass === DEMO_ADMIN_CREDENTIALS.password
  ) {
    return res.json({ authenticated: true, role: 'admin' });
  }
  return res.status(401).json({ error: 'Invalid admin credentials.' });
});

// Menu CRUD
app.get('/api/menu', (req, res) => {
  const db = readDb();
  res.json({ menuItems: db.menuItems });
});

app.post('/api/menu', (req, res) => {
  const db = readDb();
  const now = new Date().toISOString();
  const newFood = { ...req.body, id: `food-${Date.now()}`, createdAt: now, updatedAt: now };
  db.menuItems.unshift(newFood);
  writeDb(db);
  res.status(201).json({ food: newFood });
});

app.put('/api/menu', (req, res) => {
  const { id, ...updates } = req.body || {};
  const db = readDb();
  const now = new Date().toISOString();
  db.menuItems = db.menuItems.map((item) =>
    item.id === id ? { ...item, ...updates, updatedAt: now } : item
  );
  writeDb(db);
  res.json({ menuItems: db.menuItems });
});

app.delete('/api/menu', (req, res) => {
  const { id } = req.query;
  const db = readDb();
  db.menuItems = db.menuItems.filter((item) => item.id !== id);
  writeDb(db);
  res.json({ menuItems: db.menuItems });
});

// Categories CRUD
app.get('/api/categories', (req, res) => {
  const db = readDb();
  res.json({ categories: db.categories });
});

app.post('/api/categories', (req, res) => {
  const trimmed = (req.body?.name || '').trim();
  if (!trimmed) return res.status(400).json({ error: 'Name required' });
  const db = readDb();
  if (!db.categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
    db.categories.push({ id: `cat-${Date.now()}`, name: trimmed, order: db.categories.length + 1 });
    writeDb(db);
  }
  res.status(201).json({ categories: db.categories });
});

app.delete('/api/categories', (req, res) => {
  const { id } = req.query;
  const db = readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  writeDb(db);
  res.json({ categories: db.categories });
});

// Orders & Payments
app.get('/api/orders', (req, res) => {
  const db = readDb();
  res.json({ orders: db.orders });
});

app.post('/api/orders', (req, res) => {
  const { order, payment } = req.body || {};
  const db = readDb();
  db.orders.unshift(order);
  db.payments.unshift(payment);
  writeDb(db);
  res.status(201).json({ order, payment });
});

app.patch('/api/orders', (req, res) => {
  const { orderId, newStatus, note, markCashPaid } = req.body || {};
  const db = readDb();
  const nowIso = new Date().toISOString();

  if (markCashPaid) {
    db.orders = db.orders.map((o) =>
      o.id === orderId ? { ...o, paymentStatus: 'Paid', updatedAt: nowIso } : o
    );
    db.payments = db.payments.map((p) =>
      p.orderId === orderId ? { ...p, status: 'Paid', confirmedAt: nowIso } : p
    );
  } else if (newStatus) {
    db.orders = db.orders.map((o) => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        orderStatus: newStatus,
        updatedAt: nowIso,
        statusHistory: [
          ...o.statusHistory,
          {
            previousStatus: o.orderStatus,
            newStatus,
            timestamp: nowIso,
            note: note || `Status updated to ${newStatus}`,
          },
        ],
      };
    });
  }

  writeDb(db);
  res.json({ orders: db.orders, payments: db.payments });
});

app.get('/api/payments', (req, res) => {
  const db = readDb();
  res.json({ payments: db.payments });
});

// Settings
app.get('/api/settings', (req, res) => {
  const db = readDb();
  res.json({ settings: db.settings });
});

app.put('/api/settings', (req, res) => {
  const db = readDb();
  db.settings = { ...db.settings, ...(req.body || {}) };
  writeDb(db);
  res.json({ settings: db.settings });
});

app.listen(PORT, () => {
  console.log(`Musa's Food Planet Node.js API running on http://localhost:${PORT}`);
});
