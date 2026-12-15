import { ApiError, apiClient } from "@/lib/api";
import { isUuid } from "@/lib/uuid";
import type {
  DepositoRequestDTO,
  DepositoResponseDTO,
} from "@/types/deposito";

export async function depositar(
  request: DepositoRequestDTO,
): Promise<DepositoResponseDTO> {
  if (!isUuid(request.contaId)) {
    throw new ApiError("Conta inválida para o depósito.", 400);
  }

  const response = await apiClient.post<DepositoResponseDTO>(
    "/api/depositos",
    request,
  );
  return response.data;
}
