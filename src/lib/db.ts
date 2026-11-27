import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export type DB = Database.Database;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS prospects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business TEXT NOT NULL,
  contact_person TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  instagram TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL DEFAULT 'EN',
  offer TEXT NOT NULL DEFAULT 'booking-funnel',
  temperature TEXT NOT NULL DEFAULT 'cold',
  opportunity TEXT NOT NULL DEFAULT '',
  why_help TEXT NOT NULL DEFAULT '',
  angle TEXT NOT NULL DEFAULT '',
  stage TEXT NOT NULL DEFAULT 'new',
  max_stage INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT '',
  est_value_usd REAL NOT NULL DEFAULT 0,
  contract_value_usd REAL NOT NULL DEFAULT 0,
  monthly_value_usd REAL NOT NULL DEFAULT 0,
  last_contact TEXT,
  next_followup TEXT,
  opted_out INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS prospects_business ON prospects(lower(business));

CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prospect_id INTEGER REFERENCES prospects(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  on_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS activities_date ON activities(on_date);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prospect_id INTEGER REFERENCES prospects(id) ON DELETE SET NULL,
  amount REAL NOT NULL,
  currency TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  kind TEXT NOT NULL DEFAULT 'one-time',
  method TEXT NOT NULL DEFAULT '',
  received_on TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  currency TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  spent_on TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

export function openDb(file: string): DB {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  return db;
}

declare global {
  // eslint-disable-next-line no-var
  var __engineDb: DB | undefined;
}

export function getDb(): DB {
  if (!global.__engineDb) {
    const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "engine.db");
    global.__engineDb = openDb(file);
  }
  return global.__engineDb;
}
