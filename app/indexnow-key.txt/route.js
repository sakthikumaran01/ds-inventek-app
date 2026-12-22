/** Proof of ownership for IndexNow (see scripts/indexnow.mjs). 404 until INDEXNOW_KEY is set. */
export const dynamic = "force-dynamic"; // read the key on the server, not at build time

export function GET() {
  const key = process.env.INDEXNOW_KEY;
  return new Response(key || "Not found", { status: key ? 200 : 404, headers: { "Content-Type": "text/plain" } });
}
