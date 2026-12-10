import { proxyApiRequest } from "@/lib/apiProxy";

export async function GET(request: Request) {
  return proxyApiRequest(request, "api/cliente");
}

export async function POST(request: Request) {
  return proxyApiRequest(request, "api/cliente");
}
