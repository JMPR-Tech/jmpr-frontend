import { apiClient } from "@/lib/api";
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
