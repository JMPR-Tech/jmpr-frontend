import { ApiError, apiClient } from "@/lib/api";
import type { LoginRequestDTO, LoginResponseDTO } from "@/types/auth";

export async function entrar(
  request: LoginRequestDTO,
): Promise<LoginResponseDTO> {
  const response = await apiClient.post<LoginResponseDTO>(
    "/api/auth/login",
    request,
  );
  return response.data;
}

export async function sair(): Promise<void> {
  await apiClient.post("/api/auth/logout");
}

// Cliente da sessão aberta no backend (cookie do login), ou null se não houver.
// Tenta duas vezes: a hospedagem gratuita às vezes derruba a conexão (502).
export async function buscarSessao(): Promise<LoginResponseDTO | null> {
  for (let tentativa = 1; ; tentativa += 1) {
    try {
      const response = await apiClient.get<LoginResponseDTO>("/api/auth/me");
      return response.data;
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      if (tentativa >= 2 || !(error instanceof ApiError) || error.status !== 502) {
        throw error;
      }
    }
  }
}
