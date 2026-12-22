import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
let connection: DatabaseSync | undefined;
export function db() {
  if (connection) return connection;
  const root =
    process.env.GITFACES_DATA_DIR || join(process.cwd(), ".gitfaces-cache");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const store = new DatabaseSync(join(root, "workspace.sqlite"));
  store.exec(`
 PRAGMA busy_timeout=5000;
 PRAGMA journal_mode=WAL;
 PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY,message TEXT NOT NULL,page TEXT,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,account TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,login TEXT NOT NULL,goal TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user INTEGER REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS drafts(user INTEGER REFERENCES users(id) ON DELETE CASCADE,kind TEXT,login TEXT,content TEXT,modified INTEGER,PRIMARY KEY(user,kind,login));
 CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY,tries INTEGER,expires INTEGER);
 `);
  connection = store;
  return store;
}
export function limit(key: string, max: number) {
  const now = Date.now();
  db().prepare("DELETE FROM limits WHERE expires<?").run(now);
  const row = db()
    .prepare(
      "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET tries=tries+1 RETURNING tries",
    )
    .get(key, now + 600000);
  return Number(row?.tries) <= max;
}
export async function body(request: Request, limit: number) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host || "");
  const contentType = (request.headers.get("content-type") || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (
    !origin ||
    origin !==
      (local ? new URL(request.url).protocol : "https:") + "//" + host ||
    contentType !== "application/json"
  )
    return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let size = 0;
  const chunks = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return null;
  }
}
