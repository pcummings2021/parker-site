import { sendContact } from "../../contact/send-contact";

export const runtime = "nodejs";
export const maxDuration = 30;

const maxBodyBytes = 64 * 1024;

export async function POST(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "Invalid request." }, { status: 400 });

  let payload: unknown;
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let raw = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel().catch(() => {});
        return Response.json({ error: "Message is too long." }, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    payload = JSON.parse(raw + decoder.decode());
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  } finally {
    reader.releaseLock();
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = await sendContact(payload as Record<string, unknown>);
  return result.ok ? Response.json(result) : Response.json({ error: result.error }, { status: result.status });
}
