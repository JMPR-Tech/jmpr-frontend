// Avisa as outras abas do mesmo navegador quando a cliente sai da conta.
// Usa BroadcastChannel e, onde ele não existe, o evento "storage".

const CHANNEL_NAME = "jumper-guard:auth";
const STORAGE_KEY = "jumper-guard:logout";

type AuthMessage = { type: "logout" };

function openChannel() {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return null;
  }
  return new BroadcastChannel(CHANNEL_NAME);
}

export function notifyLogout() {
  const message: AuthMessage = { type: "logout" };
  const channel = openChannel();

  if (channel) {
    channel.postMessage(message);
    channel.close();
    return;
  }

  try {
    // Valor novo a cada saída para o evento disparar sempre.
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem armazenamento: as outras abas saem na próxima chamada à API.
  }
}

export function subscribeLogout(onLogout: () => void) {
  const channel = openChannel();

  if (channel) {
    channel.onmessage = (event: MessageEvent<AuthMessage>) => {
      if (event.data?.type === "logout") {
        onLogout();
      }
    };
    return () => channel.close();
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      onLogout();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}
