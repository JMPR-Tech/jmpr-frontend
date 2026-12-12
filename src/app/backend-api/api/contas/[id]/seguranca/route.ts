import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function forwardSecurityRequest(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isUuid(id)) {
    return Response.json({ mensagem: "Identificador de conta inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, `api/contas/${id}/seguranca`);
}

export async function GET(request: Request, context: RouteContext) {
  return forwardSecurityRequest(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return forwardSecurityRequest(request, context);
}
