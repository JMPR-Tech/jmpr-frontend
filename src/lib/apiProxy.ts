const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://jumperguard-backend.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function proxyApiRequest(request: Request, path: string) {
  const targetUrl = new URL(path, `${API_URL}/`);
  targetUrl.search = new URL(request.url).search;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  if (contentType) {
    headers.set("content-type", contentType);
  }
  if (accept) {
    headers.set("accept", accept);
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { mensagem: "A API está temporariamente indisponível." },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const responseContentType = upstreamResponse.headers.get("content-type");
  if (responseContentType) {
    responseHeaders.set("content-type", responseContentType);
  }

  return new Response(
    [204, 205, 304].includes(upstreamResponse.status)
      ? null
      : upstreamResponse.body,
    {
      status: upstreamResponse.status,
      headers: responseHeaders,
    },
  );
}
