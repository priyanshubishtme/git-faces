import { exhibitions } from "@/lib/exhibitions";
import { storiesMeta } from "@/lib/data-stories";
import { studio, portfolio } from "@/lib/draft";
import { body, db, limit, loginAttempt, replaceSession } from "@/lib/database";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
const profile = z.object({
  login: z.string().regex(/^[A-Za-z0-9-]{1,39}$/),
  goal: z.enum(["get-hired", "win-clients", "open-source"]),
});
const auth = profile.extend({
  action: z.enum(["register", "login"]),
  account: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{3,40}$/),
  password: z.string().min(12).max(128),
});
const draft = z.object({
  action: z.literal("save"),
  login: profile.shape.login,
  kind: z.enum(["studio", "portfolio"]),
  content: z.record(z.string(), z.unknown()),
});
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
function cookie(req: NextRequest) {
  return digest(req.cookies.get("gf_session")?.value || "");
}
async function user(req: NextRequest) {
  if (!req.cookies.get("gf_session")?.value) return;
  return await db()
    .prepare(
      "SELECT users.id,account,login,goal FROM users JOIN sessions ON users.id=sessions.\"user\" WHERE token=? AND expires>?",
    )
    .get(cookie(req), Date.now());
}
function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
function error(error: string, status = 400) {
  return reply({ error }, status);
}
function key(password: string, salt: string) {
  // Preserve compatibility with existing v2 accounts.
  const isV2 = salt.startsWith("v2$");
  const rawSalt = isV2 ? salt.slice(3) : salt;
  const params = isV2
    ? { N: 16384, r: 8, p: 1, maxmem: 48 * 1024 * 1024 }
    : { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, rawSalt, 64, params, (err, value) =>
      err ? reject(err) : resolve(value),
    ),
  );
}
export async function GET(req: NextRequest) {
  try {
    const current = await user(req);
    if (!current) return reply({ account: null });
    if (req.nextUrl.searchParams.get("view") === "identity")
      return reply({account:current.account,login:current.login,goal:current.goal});
    if (req.nextUrl.searchParams.get("view") === "shortlist")
      return reply({account:current.account,items:await db().prepare("SELECT kind,slug FROM shortlist WHERE owner=? ORDER BY modified DESC").all(current.id)});
    const drafts = (await db()
      .prepare(
        "SELECT kind,login,content,modified FROM drafts WHERE \"user\"=? ORDER BY modified DESC",
      )
      .all(current.id))
      .map((r) => ({ ...r, modified:Number(r.modified), content: JSON.parse(String(r.content)) }));
    return reply({
      account: current.account,
      login: current.login,
      goal: current.goal,
      drafts,
    });
  } catch {
    return error("Account storage is unavailable.", 503);
  }
}
let active = 0;
export async function POST(req: NextRequest) {
  try {
    const data = await body(req, 180000);
    if (!data) return error("Use a secure, same-origin connection.", 403);
    const secure = req.headers.get("origin")?.startsWith("https://");
    const options = {
      httpOnly: true,
      secure,
      sameSite: "lax" as const,
      path: "/",
    };
    if (data.action === "logout") {
      await db().prepare("DELETE FROM sessions WHERE token=?").run(cookie(req));
      const response = reply({ ok: true });
      response.cookies.set("gf_session", "", { ...options, maxAge: 0 });
      return response;
    }
    if(data.action==="shortlist"){
      const current=await user(req);
      if(!current)return error("Sign in to save a design.",401);
      const {kind,slug,save}=z.object({kind:z.enum(["readme","portfolio"]),slug:z.string().max(64),save:z.boolean()}).parse(data);
      const catalog=kind==="portfolio"?exhibitions:storiesMeta;
      if(!catalog.some(item=>item.slug===slug))return error("Unknown showcase design.");
      if(!await limit("shortlist:"+current.id,120))return error("Try again shortly.",429);
      if(save)await db().prepare("INSERT INTO shortlist(owner,kind,slug,modified) VALUES(?,?,?,?) ON CONFLICT(owner,kind,slug) DO UPDATE SET modified=excluded.modified").run(current.id,kind,slug,Date.now());
      else await db().prepare("DELETE FROM shortlist WHERE owner=? AND kind=? AND slug=?").run(current.id,kind,slug);
      return reply({ok:true});
    }
    if (data.action === "save" || data.action === "profile") {
      const current = await user(req);
      if (!current)
        return error("Sign in to save changes to this account.", 401);
      if (data.action === "profile") {
        const settings = profile.parse(data);
        await db()
          .prepare("UPDATE users SET login=?,goal=? WHERE id=?")
          .run(settings.login, settings.goal, current.id);
      } else {
        const d = draft.parse(data);
        (d.kind === "studio" ? studio : portfolio).parse(d.content);
        if (
          Object.keys(d.content).some((k) =>
            /key|secret|token|password/i.test(k),
          )
        )
          return error("Remove credentials from drafts.");
        if (!await limit("draft:" + current.id, 100))
          return error("Save limit reached. Try later.", 429);
        await db()
          .prepare("INSERT INTO drafts VALUES(?,?,?,?,?) ON CONFLICT(\"user\",kind,login) DO UPDATE SET content=excluded.content,modified=excluded.modified")
          .run(
            current.id,
            d.kind,
            d.login,
            JSON.stringify(d.content),
            Date.now(),
          );
      }
      return reply({ ok: true });
    }
    const input = auth.safeParse(data);
    if (!input.success)
      return error(
        "Use 3–40 letters, digits, underscores or hyphens for the account and 12–128 characters for the password.",
      );
    const { account, password, login, goal, action } = input.data;
    if (active >= 2) return error("Try again shortly.", 429);
    const {allowed, row} = await loginAttempt(account);
    if (!allowed || active >= 2)
      return error("Too many requests. Try again later.", 429);
    const salt = String(row?.salt || randomBytes(16).toString("hex"));
    let id = row?.id;
    active++;
    let hash: Buffer;
    try {
      hash = await key(password, salt);
    } finally {
      active--;
    }
    if (action === "register") {
      if (row) return error("That account name is unavailable.", 409);
      id = (await db()
        .prepare(
          "INSERT INTO users(account,salt,hash,login,goal) VALUES(?,?,?,?,?) RETURNING id",
        )
        .get(account, salt, hash.toString("hex"), login, goal)).id;
    } else if (
      !row ||
      !timingSafeEqual(hash, Buffer.from(String(row.hash), "hex"))
    )
      return error("Check your GitFaces account name and password.", 401);
    const token = randomBytes(32).toString("hex");
    await replaceSession(cookie(req), digest(token), Number(id));
    const response = reply({
      account,
      login: row?.login || login,
      goal: row?.goal || goal,
    });
    response.cookies.set("gf_session", token, { ...options, maxAge: 604800 });
    return response;
  } catch (e) {
    return e instanceof z.ZodError
      ? error("Invalid workspace settings.")
      : error("Account storage unavailable. Please retry later.", 503);
  }
}
