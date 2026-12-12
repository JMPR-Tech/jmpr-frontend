"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearCurrentClientId } from "@/lib/currentClient";
import { clearCurrentPixOperations } from "@/lib/currentPixOperations";
import { subscribeLogout } from "@/lib/sessionBroadcast";

// Quando a cliente sai em outra aba, esta aba também limpa os dados e volta
// para o login, sem esperar a próxima chamada à API responder 401.
export function LogoutSync() {
  const router = useRouter();

  useEffect(
    () =>
      subscribeLogout(() => {
        clearCurrentClientId();
        clearCurrentPixOperations();
        router.replace("/login");
      }),
    [router],
  );

  return null;
}
