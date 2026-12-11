import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function forwardClientRequest(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isUuid(id)) {
    return Response.json({ mensagem: "Identificador de cliente inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, `api/cliente/${id}`);
}

export async function GET(request: Request, context: RouteContext) {
  return forwardClientRequest(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return forwardClientRequest(request, context);
}
