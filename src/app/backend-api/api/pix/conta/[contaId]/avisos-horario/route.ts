import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

type RouteContext = {
  params: Promise<{ contaId: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { contaId } = await context.params;
  if (!isUuid(contaId)) {
    return Response.json({ mensagem: "Identificador de conta inválido." }, { status: 400 });
  }

  return proxyApiRequest(
    request,
    `api/pix/conta/${contaId}/avisos-horario`,
  );
}
