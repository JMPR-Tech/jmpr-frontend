"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "jumper-guard-sidebar-mode";
const CHANGE_EVENT = "jumper-sidebar-mode-change";

type SidebarMode = "expanded" | "compact";

function getSnapshot(): SidebarMode {
  const currentMode = document.documentElement.dataset.sidebarMode;
  if (currentMode === "expanded" || currentMode === "compact") {
    return currentMode;
  }

  try {
    const storedMode = window.localStorage.getItem(STORAGE_KEY);
    return storedMode === "compact" ? "compact" : "expanded";
  } catch {
    return "expanded";
  }
}

function getServerSnapshot(): SidebarMode {
  return "expanded";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useSidebarPreference() {
  const mode = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const toggle = useCallback(() => {
    const nextMode: SidebarMode =
      mode === "expanded" ? "compact" : "expanded";
    document.documentElement.dataset.sidebarMode = nextMode;

    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // The in-memory data attribute keeps the control usable when storage is blocked.
    }

    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [mode]);

  return { isExpanded: mode === "expanded", toggle };
}
