const CURRENT_CLIENT_ID_KEY = "jumper-guard:client-id";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function saveCurrentClientId(id: string | undefined) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    if (!id || !UUID_PATTERN.test(id)) {
      window.sessionStorage.removeItem(CURRENT_CLIENT_ID_KEY);
      return false;
    }

    window.sessionStorage.setItem(CURRENT_CLIENT_ID_KEY, id);
    return true;
  } catch {
    return false;
  }
}

export function clearCurrentClientId() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(CURRENT_CLIENT_ID_KEY);
  } catch {
    // Sem acesso ao sessionStorage: não há o que limpar.
  }
}

export function getCurrentClientId() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const id = window.sessionStorage.getItem(CURRENT_CLIENT_ID_KEY);
    return id && UUID_PATTERN.test(id) ? id : null;
  } catch {
    return null;
  }
}
