"use client";

import { useCallback, useSyncExternalStore } from "react";
import { Eye, EyeOff } from "lucide-react";
import { formatCurrency } from "@/features/statement/statementFormatting";

const STORAGE_KEY = "jumper-guard-dashboard-hide-values";
const CHANGE_EVENT = "jumper-dashboard-values-change";

function getSnapshot() {
  const storedValue = document.documentElement.dataset.dashboardValuesHidden;
  if (storedValue === "true" || storedValue === "false") {
    return storedValue === "true";
  }

  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribe(onStoreChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) {
      return;
    }

    document.documentElement.dataset.dashboardValuesHidden =
      event.newValue === "true" ? "true" : "false";
    onStoreChange();
  }

  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useDashboardValues() {
  const hideValues = useSyncExternalStore(subscribe, getSnapshot, () => false);
  const setHideValues = useCallback((hidden: boolean) => {
    document.documentElement.dataset.dashboardValuesHidden = String(hidden);

    try {
      window.localStorage.setItem(STORAGE_KEY, String(hidden));
    } catch {
      // The document attribute keeps this dashboard preference usable.
    }

    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { hideValues, setHideValues };
}

export function DashboardValuesToggle() {
  const { hideValues, setHideValues } = useDashboardValues();
  const isHydrated = useHydrated();
  const isHidden = hideValues || !isHydrated;

  return (
    <button
      type="button"
      aria-label={isHidden ? "Mostrar valores" : "Ocultar valores"}
      aria-pressed={isHidden}
      onClick={() => setHideValues(isHydrated ? !hideValues : false)}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#D9EAE6] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {isHidden ? (
        <EyeOff aria-hidden="true" className="size-5" />
      ) : (
        <Eye aria-hidden="true" className="size-5" />
      )}
    </button>
  );
}

export function DashboardMoneyValue({
  value,
  prefix = "",
}: {
  value: number;
  prefix?: string;
}) {
  const { hideValues } = useDashboardValues();
  const isHydrated = useHydrated();
  const isHidden = hideValues || !isHydrated;

  return (
    <span>
      {isHidden ? (
        <>
          <span aria-hidden="true">R$ ••••</span>
          <span className="sr-only">Valor oculto</span>
        </>
      ) : (
        <>
          {prefix}
          {formatCurrency(value)}
        </>
      )}
    </span>
  );
}
