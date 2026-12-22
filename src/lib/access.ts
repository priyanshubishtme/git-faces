import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { db } from "./database";

export async function requireAccount(request: NextRequest) {
  const token = request.cookies.get("gf_session")?.value;
  if (token) {
    try {
      const digest = createHash("sha256").update(token).digest("hex");
      if (
        await db()
          .prepare("SELECT 1 FROM sessions WHERE token=? AND expires>?")
          .get(digest, Date.now())
      )
        return;
    } catch {
      return Response.json(
        { error: "Account storage unavailable." },
        { status: 503 },
      );
    }
  }
  return Response.json(
    { error: "Sign in to GitFaces to continue." },
    { status: 401 },
  );
}
