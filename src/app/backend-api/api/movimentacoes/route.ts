import { isUuid, proxyApiRequest } from "@/lib/apiProxy";

const tiposValidos = new Set(["DEPOSITO", "PIX_ENVIADO", "PIX_RECEBIDO"]);

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const contaId = params.get("contaId");
  const tipo = params.get("tipo");
  const dataInicio = params.get("dataInicio");
  const dataFim = params.get("dataFim");

  if (!contaId || !isUuid(contaId)) {
    return Response.json({ mensagem: "Identificador de conta inválido." }, { status: 400 });
  }
  if (tipo && !tiposValidos.has(tipo)) {
    return Response.json({ mensagem: "Tipo de movimentação inválido." }, { status: 400 });
  }
  if ((dataInicio && !isDate(dataInicio)) || (dataFim && !isDate(dataFim))) {
    return Response.json({ mensagem: "Período de movimentação inválido." }, { status: 400 });
  }

  return proxyApiRequest(request, "api/movimentacoes");
}
