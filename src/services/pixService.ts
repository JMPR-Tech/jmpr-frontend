import { apiClient } from "@/lib/api";
import type {
  PixRequestDTO,
  PixResponseDTO,
  PixVerificacaoRequestDTO,
} from "@/types/pix";

export async function criarPix(request: PixRequestDTO) {
  const response = await apiClient.post<PixResponseDTO>("/api/pix", request);
  return response.data;
}

export async function confirmarPix(id: string) {
  const response = await apiClient.put<PixResponseDTO>(
    `/api/pix/${encodeURIComponent(id)}/confirmar`,
  );
  return response.data;
}

export async function verificarPix(
  id: string,
  request: PixVerificacaoRequestDTO,
) {
  const response = await apiClient.put<PixResponseDTO>(
    `/api/pix/${encodeURIComponent(id)}/verificar`,
    request,
  );
  return response.data;
}

export async function cancelarPix(id: string) {
  const response = await apiClient.put<PixResponseDTO>(
    `/api/pix/${encodeURIComponent(id)}/cancelar`,
  );
  return response.data;
}

export async function buscarAvisosHorario(contaId: string) {
  const response = await apiClient.get<PixResponseDTO[]>(
    `/api/pix/conta/${encodeURIComponent(contaId)}/avisos-horario`,
  );
  return response.data;
}
