import { isUuid } from "@/lib/uuid";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://jumperguard-backend.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

export { isUuid };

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
  // Repassa ao backend só o cookie da sessão do login (JSESSIONID);
  // os demais cookies do domínio do front não saem daqui.
  const sessionCookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("JSESSIONID="));
  if (sessionCookie) {
    headers.set("cookie", sessionCookie);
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
  // Devolve ao navegador o cookie de sessão criado ou encerrado pelo backend.
  for (const setCookie of upstreamResponse.headers.getSetCookie()) {
    responseHeaders.append("set-cookie", setCookie);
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
