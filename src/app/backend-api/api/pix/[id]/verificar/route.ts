import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isUuid(id)) {
    return Response.json({ mensagem: "Identificador do Pix inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, `api/pix/${id}/verificar`);
}
