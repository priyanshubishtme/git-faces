import { db, body, limit } from "@/lib/database";
import { randomUUID } from "node:crypto";
import { z } from "zod";
export async function POST(req: Request) {
  const result = z
    .object({
      message: z.string().trim().min(2).max(1000),
      page: z.string().max(200).optional(),
    })
    .safeParse(await body(req, 5000));
  if (!result.success)
    return Response.json({ error: "Invalid feedback" }, { status: 400 });
  try {
    if (!await limit("feedback", 100))
      return Response.json({ error: "Try again later" }, { status: 429 });
    const id = randomUUID();
    await db()
      .prepare("INSERT INTO feedback VALUES(?,?,?,?)")
      .run(id, result.data.message, result.data.page || "/", Date.now());
    return Response.json({ ok: true, id });
  } catch {
    return Response.json(
      { error: "Feedback storage unavailable" },
      { status: 503 },
    );
  }
}
