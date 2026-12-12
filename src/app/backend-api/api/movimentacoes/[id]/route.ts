import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const contaId = new URL(request.url).searchParams.get("contaId");

  if (!isUuid(id)) {
    return Response.json({ mensagem: "Identificador da movimentação inválido." }, { status: 400 });
  }
  if (!contaId || !isUuid(contaId)) {
    return Response.json({ mensagem: "Identificador de conta inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, `api/movimentacoes/${id}`);
}
