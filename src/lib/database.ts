import {neon} from "@neondatabase/serverless";
import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
let connection: DatabaseSync | undefined;
function sqlite() {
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
 CREATE TABLE IF NOT EXISTS shortlist (owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,kind TEXT NOT NULL,slug TEXT NOT NULL,modified INTEGER NOT NULL,PRIMARY KEY(owner,kind,slug));
 CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY,tries INTEGER,expires INTEGER);
 `);
  connection = store;
  return store;
}
// Shared parameterized statements for local SQLite and managed Postgres.
const remote=process.env.DATABASE_URL?neon(process.env.DATABASE_URL):null;
type Row=Record<string,string|number|null>;
export function db(){
 return {prepare(statement:string){
   async function query(mode:"run"|"all",args:(string|number|null)[]):Promise<Row[]>{
     if(remote){
       let n=0;
       const sql=statement.replace(/\?/g,()=>"$"+(++n));
       return await remote.query(sql,args) as Row[];
     }
     const prepared=sqlite().prepare(statement);
     if(mode==="run"){prepared.run(...args);return []}
     return prepared.all(...args) as Row[];
   }
   return {
     all:(...args:(string|number|null)[])=>query("all",args),
     get:async (...args:(string|number|null)[])=>(await query("all",args))[0],
     run:(...args:(string|number|null)[])=>query("run",args)
   }
 }}
}
// Batch login operations on each side of the password check. Never hold a
// database transaction open during the memory-intensive password verification.
export async function loginAttempt(account: string) {
  if (!remote) {
    const allowed = await limit("account:" + account, 15) && await limit("authentication", 120);
    return {allowed, row: await db().prepare("SELECT * FROM users WHERE account=?").get(account)};
  }
  const now = Date.now();
  const [, counts, users] = await remote.transaction([
    remote`DELETE FROM limits WHERE expires < ${now}`,
    remote`INSERT INTO limits (bucket, tries, expires)
         VALUES ('authentication',1,${now + 600000}),(${"account:" + account},1,${now + 600000})
         ON CONFLICT(bucket) DO UPDATE SET tries=limits.tries+1 RETURNING bucket,tries`,
    remote`SELECT * FROM users WHERE account=${account}`,
  ]);
  const allowed = counts.length === 2 && counts.every(r => Number(r.tries) <= (r.bucket === "authentication" ? 120 : 15));
  return {allowed, row: users[0] as Row | undefined};
}

export async function replaceSession(old: string, token: string, id: number) {
  const now = Date.now();
  const expires = now + 604800000;
  if (remote) {
    await remote.transaction([
      remote`DELETE FROM sessions WHERE expires<=${now} OR token=${old}`,
      remote`INSERT INTO sessions(token,"user",expires) VALUES(${token},${id},${expires})`,
    ]);
  } else {
    await db().prepare("DELETE FROM sessions WHERE expires<=? OR token=?").run(now, old);
    await db().prepare("INSERT INTO sessions VALUES(?,?,?)").run(token, id, expires);
  }
}

export async function limit(key: string, max: number) {
  const now = Date.now();
  await db().prepare("DELETE FROM limits WHERE expires<?").run(now);
  const row = await db().prepare(
    "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET tries=limits.tries+1 RETURNING tries"
  ).get(key, now+600000);
  return Number(row?.tries)<=max;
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
