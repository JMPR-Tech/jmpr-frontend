import { apiClient } from "@/lib/api";
import type {
  ConfiguracaoSegurancaRequestDTO,
  ConfiguracaoSegurancaResponseDTO,
  ContaResponseDTO,
  SaldoResponseDTO,
} from "@/types/conta";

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

export async function buscarConfiguracaoSeguranca(id: string) {
  const response = await apiClient.get<ConfiguracaoSegurancaResponseDTO>(
    `/api/contas/${encodeURIComponent(id)}/seguranca`,
  );
  return response.data;
}

export async function atualizarConfiguracaoSeguranca(
  id: string,
  request: ConfiguracaoSegurancaRequestDTO,
) {
  const response = await apiClient.put<ConfiguracaoSegurancaResponseDTO>(
    `/api/contas/${encodeURIComponent(id)}/seguranca`,
    request,
  );
  return response.data;
}
