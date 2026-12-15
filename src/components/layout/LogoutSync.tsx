"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { subscribeSessionExpired } from "@/lib/api";
import { clearCurrentClientId } from "@/lib/currentClient";
import { clearCurrentPixOperations } from "@/lib/currentPixOperations";
import { subscribeLogout } from "@/lib/sessionBroadcast";
import { buscarSessao } from "@/services/authService";

// Confere a sessão no máximo uma vez por minuto ao voltar para a aba.
const SESSION_CHECK_INTERVAL_MS = 60_000;

// Leva a cliente ao login, limpando os dados desta aba, quando:
// - ela sai em outra aba (sem esperar a próxima chamada à API);
// - a sessão expira: o backend apaga a sessão após 30 min sem uso ou ao
//   reiniciar. Como hoje só o /me exige sessão, a aba confere o /me quando
//   volta a ficar visível; uma rota que responder 401 também avisa.
export function LogoutSync() {
  const router = useRouter();

  useEffect(() => {
    let lastCheck = Date.now();
    let checking = false;

    function leave(expired: boolean) {
      clearCurrentClientId();
      clearCurrentPixOperations();
      router.replace(expired ? "/login?motivo=sessao-expirada" : "/login");
    }

    async function checkSession() {
      if (
        document.visibilityState !== "visible" ||
        checking ||
        Date.now() - lastCheck < SESSION_CHECK_INTERVAL_MS
      ) {
        return;
      }

      checking = true;
      lastCheck = Date.now();
      try {
        if (!(await buscarSessao())) {
          leave(true);
        }
      } catch {
        // Servidor fora do ar ou acordando: confere de novo na próxima volta.
      } finally {
        checking = false;
      }
    }

    const onReturn = () => void checkSession();
    const stopLogout = subscribeLogout(() => leave(false));
    const stopExpired = subscribeSessionExpired(() => leave(true));
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);

    return () => {
      stopLogout();
      stopExpired();
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, [router]);

  return null;
}
