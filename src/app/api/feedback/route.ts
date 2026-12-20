import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const FeedbackSchema = z.object({
  message: z.string().min(2).max(1000),
  page: z.string().max(200).optional(),
});

const globalFeedback = globalThis as typeof globalThis & {
  __gitfacesFeedback?: Array<{ id: string; message: string; page: string; createdAt: string }>;
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please write a short message first." }, { status: 400 });
  }

  const list = globalFeedback.__gitfacesFeedback ?? [];
  const entry = {
    id: crypto.randomUUID(),
    message: parsed.data.message.trim(),
    page: parsed.data.page || "/",
    createdAt: new Date().toISOString(),
  };
  list.push(entry);
  globalFeedback.__gitfacesFeedback = list.slice(-200);

  return NextResponse.json({ ok: true, id: entry.id });
}
