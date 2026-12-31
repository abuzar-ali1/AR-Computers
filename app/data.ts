import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { offer, type CustomerReview, type RequestKind } from "./settings";

let database: DatabaseSync | undefined;

export function db() {
  if (database) return database;
  const directory = path.resolve(process.env.AR_DATA_DIR || path.join(process.cwd(), ".ar-data"));
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(path.join(directory, "store.sqlite"));
  connection.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS requests (
      ref TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
      message TEXT NOT NULL, promo TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Received',
      created INTEGER NOT NULL, updated INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, comment TEXT NOT NULL,
      topic TEXT NOT NULL, rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      state TEXT NOT NULL DEFAULT 'Pending', created INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS recent_requests ON requests(created DESC);
    CREATE INDEX IF NOT EXISTS recent_reviews ON reviews(state,created DESC);
  `);
  database = connection;
  return connection;
}

export function createRequest(kind: RequestKind, name: string, phone: string, message: string, claim: boolean) {
  const now = Date.now();
  const promo = kind === "Repair" && claim ? offer.code : "";
  const duplicate = db().prepare("SELECT ref FROM requests WHERE phone=? AND kind=? AND message=? AND promo=? AND created>? LIMIT 1")
    .get(phone, kind, message, promo, now - 90_000);
  if (duplicate) return String(duplicate.ref);
  const ref = "AR-" + randomBytes(7).toString("hex").toUpperCase();
  db().prepare("INSERT INTO requests(ref,kind,name,phone,message,promo,created,updated) VALUES(?,?,?,?,?,?,?,?)")
    .run(ref, kind, name, phone, message, promo, now, now);
  return ref;
}

export function published() {
  return db().prepare("SELECT name,comment,topic,rating FROM reviews WHERE state='Published' ORDER BY created DESC LIMIT 30").all() as CustomerReview[];
}

export function inbox() {
  return {
    requests: db().prepare("SELECT * FROM requests ORDER BY created DESC LIMIT 250").all(),
    reviews: db().prepare("SELECT * FROM reviews ORDER BY created DESC LIMIT 250").all(),
  };
}
