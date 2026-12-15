"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type PreferencesContextValue = {
  hideBalances: boolean;
  setHideBalances: Dispatch<SetStateAction<boolean>>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

// Preferência do aparelho: fica no navegador e vale para todas as abas.
const HIDE_BALANCES_KEY = "jumper-guard:hide-balances";
const listeners = new Set<() => void>();
// Usado quando o navegador bloqueia o armazenamento.
let memoryValue = false;

function readHideBalances() {
  try {
    return window.localStorage.getItem(HIDE_BALANCES_KEY) === "true";
  } catch {
    return memoryValue;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === HIDE_BALANCES_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const hideBalances = useSyncExternalStore(
    subscribe,
    readHideBalances,
    () => false,
  );

  const setHideBalances = useCallback<Dispatch<SetStateAction<boolean>>>(
    (value) => {
      const next =
        typeof value === "function" ? value(readHideBalances()) : value;
      memoryValue = next;
      try {
        window.localStorage.setItem(HIDE_BALANCES_KEY, String(next));
      } catch {
        // Sem acesso ao armazenamento: a escolha vale só até recarregar.
      }
      listeners.forEach((listener) => listener());
    },
    [],
  );

  return (
    <PreferencesContext.Provider
      value={{
        hideBalances,
        setHideBalances,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const preferences = useContext(PreferencesContext);

  if (!preferences) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }

  return preferences;
}
