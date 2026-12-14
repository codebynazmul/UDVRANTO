export const MAX_RESUME_BYTES = 4 * 1024 * 1024;
export const MAX_APPLICATION_BYTES = MAX_RESUME_BYTES + 256 * 1024;

export class RequestBodyTooLarge extends Error {}

export async function readBoundedBody(request: Request, limit: number): Promise<Response> {
  if (Number(request.headers.get("content-length")) > limit) {
    throw new RequestBodyTooLarge();
  }
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { headers: request.headers });

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => undefined);
        throw new RequestBodyTooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(Buffer.concat(chunks, size), { headers: request.headers });
}
