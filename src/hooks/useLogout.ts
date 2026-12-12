"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { clearCurrentClientId } from "@/lib/currentClient";
import { clearCurrentPixOperations } from "@/lib/currentPixOperations";
import { sair } from "@/services/authService";

export function useLogout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await sair();
    } catch {
      // Mesmo se a API falhar, os dados da cliente saem deste navegador.
    } finally {
      clearCurrentClientId();
      clearCurrentPixOperations();
      router.replace("/login");
    }
  }, [isLoggingOut, router]);

  return { logout, isLoggingOut };
}
