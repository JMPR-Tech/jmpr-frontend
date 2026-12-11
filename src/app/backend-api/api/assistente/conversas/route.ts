import { proxyApiRequest } from "@/lib/apiProxy";

export async function GET(request: Request) {
  return proxyApiRequest(request, "api/assistente/conversas");
}
