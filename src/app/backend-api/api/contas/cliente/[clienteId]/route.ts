import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ clienteId: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { clienteId } = await context.params;
  if (!isUuid(clienteId)) {
    return Response.json({ mensagem: "Identificador de cliente inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, `api/contas/cliente/${clienteId}`);
}
