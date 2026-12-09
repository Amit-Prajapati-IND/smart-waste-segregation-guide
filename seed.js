import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, 'data');
export const DB_PATH = path.join(DATA_DIR, 'waste_guide.db');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) {
    return false;
  }
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = crypto.scryptSync(String(password), salt, 64);
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function openDatabase(dbPath = DB_PATH) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS waste_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      instructions TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'campus_verified'
    );

    CREATE TABLE IF NOT EXISTS bins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      location TEXT NOT NULL,
      accepted_categories TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS suggestions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      notes TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campus_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'resident'
    );
  `);
}

const SEED_USERS = [
  {
    campus_id: 'GLA2026',
    password: 'gla123',
    name: 'Aarav Sharma',
    role: 'resident',
  },
  {
    campus_id: 'VOL001',
    password: 'vol123',
    name: 'Meera Devi',
    role: 'volunteer',
  },
];

const SEED_WASTE_ITEMS = [
  {
    name: 'banana peel',
    category: 'Wet Waste',
    instructions:
      'Dispose directly into the Green Wet-Waste / Compost bin. Do not wrap in plastic bags so campus composting remains uncontaminated.',
    source: 'campus_verified',
  },
  {
    name: 'plastic water bottle',
    category: 'Dry Waste',
    instructions:
      'Empty remaining water, crush the bottle flat, keep the cap attached, and place it into the Blue Dry-Waste recycling bin.',
    source: 'campus_verified',
  },
  {
    name: 'old AA battery',
    category: 'E-Waste',
    instructions:
      'Never discard in hostel or cafeteria bins. Tape terminals if corroded and deposit in the Purple E-Waste drop-off box.',
    source: 'campus_verified',
  },
  {
    name: 'expired medicine strip',
    category: 'Hazardous Waste',
    instructions:
      'Keep unused tablets sealed in original blister packaging inside a closed paper pouch and place in the Red Hazardous Waste bin.',
    source: 'campus_verified',
  },
  {
    name: 'leftover hostel mess rice',
    category: 'Wet Waste',
    instructions:
      'Drain excess curry or water and scrape food scraps directly into the Green Wet-Waste / Compost bin without plastic liners.',
    source: 'campus_verified',
  },
  {
    name: 'clean lecture handout paper',
    category: 'Dry Waste',
    instructions:
      'Keep sheets dry and free of food or oil stains, remove metal staples if convenient, and place in the Blue Dry-Waste bin.',
    source: 'campus_verified',
  },
  {
    name: 'broken USB cable',
    category: 'E-Waste',
    instructions:
      'Coil the damaged cable neatly and deposit it into the Purple E-Waste drop-off box at the Central Library or Academic Block I.',
    source: 'campus_verified',
  },
  {
    name: 'used bandage wrap',
    category: 'Hazardous Waste',
    instructions:
      'Wrap securely inside a closed paper pouch or bio-safe bag and place strictly in the covered Red Hazardous Waste bin.',
    source: 'campus_verified',
  },
];

const SEED_BINS = [
  {
    label: 'Central Cafeteria Green & Blue Station',
    location: 'Central Cafeteria — Ground Floor Exit',
    accepted_categories: ['Wet Waste', 'Dry Waste'],
  },
  {
    label: 'Academic Block I Atrium',
    location: 'Academic Block I — Main Atrium East Wing',
    accepted_categories: ['Dry Waste', 'Wet Waste', 'E-Waste'],
  },
  {
    label: 'Hostel Block A Courtyard',
    location: 'Hostel Block A — Courtyard Utility Bay',
    accepted_categories: ['Wet Waste', 'Dry Waste', 'Hazardous Waste'],
  },
  {
    label: 'Central Library Tech E-Waste Drop',
    location: 'Central Library — Circulation & Tech Desk',
    accepted_categories: ['E-Waste', 'Dry Waste'],
  },
  {
    label: 'Health Center Hazardous Bin',
    location: 'GLA Health Centre — Dispensary Reception',
    accepted_categories: ['Hazardous Waste'],
  },
  {
    label: 'Main Gate Recycling Point',
    location: 'GLA Main Gate — Campus Transit Plaza',
    accepted_categories: ['Dry Waste', 'Wet Waste', 'E-Waste'],
  },
];

const SEED_SUGGESTIONS = [
  {
    user_id: 'GLA2026',
    item_name: 'Paper tea cup with plastic lining',
    notes:
      'Bought from Central Cafeteria kiosk; unclear whether the inner waterproof coating belongs in Dry or Wet waste.',
    status: 'pending',
  },
  {
    user_id: 'GLA2026',
    item_name: 'Thermocol lab packaging',
    notes:
      'Found outside Academic Block I electronics lab after equipment delivery.',
    status: 'approved',
  },
];

export function seedDatabase(db, { force = false } = {}) {
  const runSeed = db.transaction(() => {
    const itemCount = db.prepare('SELECT COUNT(*) AS count FROM waste_items').get().count;
    const binCount = db.prepare('SELECT COUNT(*) AS count FROM bins').get().count;
    const suggestionCount = db
      .prepare('SELECT COUNT(*) AS count FROM suggestions')
      .get().count;

    // Seed demo users idempotently
    const findUserStmt = db.prepare(
      'SELECT id FROM users WHERE LOWER(campus_id) = LOWER(?)'
    );
    const insertUserStmt = db.prepare(
      'INSERT INTO users (campus_id, name, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    for (const user of SEED_USERS) {
      if (!findUserStmt.get(user.campus_id)) {
        insertUserStmt.run(
          user.campus_id,
          user.name,
          hashPassword(user.password),
          user.role
        );
      }
    }

    // Seed waste_items if empty (or when forced via npm run seed)
    if (force || itemCount === 0) {
      const insertItemStmt = db.prepare(
        'INSERT OR IGNORE INTO waste_items (name, category, instructions, source) VALUES (?, ?, ?, ?)'
      );
      for (const item of SEED_WASTE_ITEMS) {
        insertItemStmt.run(item.name, item.category, item.instructions, item.source);
      }
    }

    // Seed bins if empty
    if (binCount === 0) {
      const insertBinStmt = db.prepare(
        'INSERT INTO bins (label, location, accepted_categories) VALUES (?, ?, ?)'
      );
      for (const bin of SEED_BINS) {
        insertBinStmt.run(
          bin.label,
          bin.location,
          JSON.stringify(bin.accepted_categories)
        );
      }
    }

    // Seed suggestions if empty
    if (suggestionCount === 0) {
      const insertSuggestionStmt = db.prepare(
        'INSERT INTO suggestions (user_id, item_name, notes, status) VALUES (?, ?, ?, ?)'
      );
      for (const s of SEED_SUGGESTIONS) {
        insertSuggestionStmt.run(s.user_id, s.item_name, s.notes, s.status);
      }
    }
  });

  runSeed();
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  const db = openDatabase();
  try {
    initSchema(db);
    seedDatabase(db, { force: true });
    const stats = {
      users: db.prepare('SELECT COUNT(*) AS count FROM users').get().count,
      waste_items: db.prepare('SELECT COUNT(*) AS count FROM waste_items').get().count,
      bins: db.prepare('SELECT COUNT(*) AS count FROM bins').get().count,
      suggestions: db.prepare('SELECT COUNT(*) AS count FROM suggestions').get().count,
    };
    console.log('Seeded GLA Smart Waste Segregation Guide SQLite database:', stats);
  } finally {
    db.close();
  }
}
