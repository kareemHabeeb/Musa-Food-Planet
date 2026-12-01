import fs from 'fs';
import path from 'path';
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from '../../../src/data/initialMenu.js';
import { INITIAL_SETTINGS } from '../../../src/data/initialSettings.js';

const DATA_DIR = path.join(process.cwd(), 'data');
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

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
