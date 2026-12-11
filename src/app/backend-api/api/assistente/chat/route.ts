import { proxyApiRequest } from "@/lib/apiProxy";

export async function POST(request: Request) {
  return proxyApiRequest(request, "api/assistente/chat");
}
