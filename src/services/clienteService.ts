import { apiClient, ApiError } from "@/lib/api";
import type { ClienteRequestDTO, ClienteResponseDTO } from "@/types/cliente";

export async function cadastrarCliente(
  request: ClienteRequestDTO,
): Promise<ClienteResponseDTO> {
  const response = await apiClient.post<ClienteResponseDTO>(
    "/api/cliente",
    request,
  );

  if (response.status !== 201) {
    throw new ApiError(
      "A API não confirmou a criação do cadastro. Tente novamente.",
      response.status,
    );
  }

  return response.data;
}
