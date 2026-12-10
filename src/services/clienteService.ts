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

export async function listarClientes(): Promise<ClienteResponseDTO[]> {
  const response = await apiClient.get<ClienteResponseDTO[]>("/api/cliente");
  return response.data;
}

export async function buscarClientePorId(
  id: string,
): Promise<ClienteResponseDTO> {
  const response = await apiClient.get<ClienteResponseDTO>(
    `/api/cliente/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function atualizarCliente(
  id: string,
  request: ClienteRequestDTO,
): Promise<ClienteResponseDTO> {
  const response = await apiClient.put<ClienteResponseDTO>(
    `/api/cliente/${encodeURIComponent(id)}`,
    request,
  );
  return response.data;
}
