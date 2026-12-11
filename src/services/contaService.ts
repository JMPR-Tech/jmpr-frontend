import { apiClient } from "@/lib/api";
import type { ContaResponseDTO, SaldoResponseDTO } from "@/types/conta";

export async function buscarConta(id: string) {
  const response = await apiClient.get<ContaResponseDTO>(
    `/api/contas/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function buscarContaDoCliente(clienteId: string) {
  const response = await apiClient.get<ContaResponseDTO>(
    `/api/contas/cliente/${encodeURIComponent(clienteId)}`,
  );
  return response.data;
}

export async function buscarSaldoConta(id: string) {
  const response = await apiClient.get<SaldoResponseDTO>(
    `/api/contas/${encodeURIComponent(id)}/saldo`,
  );
  return response.data;
}
