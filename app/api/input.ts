const counters = new Map<string, { start: number; count: number }>();
export function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function clean(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) return "";
  return value.trim();
}

export function phoneNumber(value: unknown) {
  const n = clean(value, 30).replace(/[\s()+-]/g, "");
  if (!/^[0-9]{10,15}$/.test(n)) return "";
  return n.startsWith("03") && n.length === 11 ? "92" + n.slice(1) : n;
}

export async function input(request: Request, route: string, max = 25) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && (!host || (origin !== "https://" + host && origin !== "http://" + host))) {
    return reply({ error: "Please send this form from the store website." }, 403);
  }
  if (!request.headers.get("content-type")?.includes("application/json")) return reply({error:"Use the online form."},415);
  const key = route + (request.headers.get("x-real-ip") || "store");
  const now = Date.now();
  let counter = counters.get(key);
  if (!counter || now - counter.start >= 60000) {
    counter = { start: now, count: 0 };
    if (counters.size > 5000) counters.clear();
    counters.set(key, counter);
  }
  if (++counter.count > max) return reply({ error: "Too many requests. Please try again in a minute." }, 429);
  if (Number(request.headers.get("content-length")) > 16000 || !request.body)
    return reply({ error: "Please check the length of your message." }, 400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.length;
    if (size > 16000) {
      await reader.cancel();
      return reply({error:"Message is too long."},413);
    }
    chunks.push(chunk.value);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch { /* Handled by the form error below. */ }
  return reply({error:"Check the form and try again."},400);
}
