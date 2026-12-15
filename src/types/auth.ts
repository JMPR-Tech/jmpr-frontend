import type { ClienteResponseDTO } from "@/types/cliente";

export type LoginRequestDTO = {
  email: string;
  senha: string;
};

export type LoginResponseDTO = ClienteResponseDTO;
