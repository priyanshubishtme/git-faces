import { design, requestShape, specification } from "./design.ts";

function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export async function generateDesign(
  request: Request,
  send: typeof fetch = fetch,
) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  // Next normalizes the URL of a loopback request to localhost. The browser
  // uses the actual host and port in its Origin header.
  const host = request.headers.get("host") || url.host;
  const local = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(host);
  const expected = (local ? url.protocol : "https:") + "//" + host;
  const failure = (error: string, status: number) => reply({ error }, status);
  if (
    !origin ||
    origin !== expected ||
    (!local &&
      url.protocol !== "https:" &&
      request.headers.get("x-forwarded-proto") !== "https")
  )
    return failure("Use HTTPS or a local GitFaces server.", 403);
  if (
    request.headers.get("content-type") !== "application/json" ||
    Number(request.headers.get("content-length")) > 8192
  )
    return failure("Invalid request.", 400);
  const auth = request.headers.get("authorization");
  if (!auth || !/^Bearer sk-[a-zA-Z0-9_-]{15,480}$/.test(auth))
    return failure("Enter a valid OpenAI API key.", 401);
  const reader = request.body?.getReader();
  if (!reader) return failure("Missing design brief.", 400);
  let size = 0;
  const decoder = new TextDecoder();
  let input = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return failure("Brief too long.", 413);
      }
      input += decoder.decode(value, { stream: true });
    }
    input += decoder.decode();
  } catch {
    return failure("Invalid request.", 400);
  }
  let body: unknown;
  try {
    body = JSON.parse(input);
  } catch {
    return failure("Invalid JSON.", 400);
  }
  const args = requestShape.safeParse(body);
  if (!args.success || JSON.stringify(args.data).includes(auth.slice(7)))
    return failure("Enter a short design brief without secrets.", 400);
  try {
    const response = await send("https://api.openai.com/v1/responses", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(35000),
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        store: false,
        max_output_tokens: 650,
        instructions:
          "Design an original GitHub README by composing an ordered subset of the provided blocks. Use previous as the layout to revise. Pick one hero slug. Avoid duplicate blocks. Use plain text only, no punctuation except periods, commas or hyphens. Name under 45 characters. Role and phrase under 110 characters. Do not invent credentials, employers or achievements. No links, code, HTML or secrets.",
        input: JSON.stringify(args.data),
        text: {
          format: {
            type: "json_schema",
            name: "readme_layout",
            strict: true,
            schema: specification,
          },
        },
      }),
    });
    if (response.status === 401 || response.status === 403)
      return failure("OpenAI rejected this key or model access.", 401);
    if (response.status === 429)
      return failure("Check your provider quota or try later.", 429);
    if (!response.ok)
      return failure("The provider could not create a layout.", 502);
    const result = await response.json();
    const message = result.output?.find(
      (item: { type: string }) => item.type === "message",
    );
    const text = message?.content?.find(
      (item: { type: string }) => item.type === "output_text",
    )?.text;
    const proposal = design.safeParse(JSON.parse(text));
    if (!proposal.success || text.includes(auth.slice(7)))
      return failure("The layout was incomplete. Try a shorter brief.", 502);
    return reply(proposal.data);
  } catch {
    return failure(
      "No usable design returned. Your current layout is unchanged.",
      502,
    );
  }
}
