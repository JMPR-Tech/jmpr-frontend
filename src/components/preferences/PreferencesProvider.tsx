"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type PreferencesContextValue = {
  hideBalances: boolean;
  setHideBalances: Dispatch<SetStateAction<boolean>>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [hideBalances, setHideBalances] = useState(false);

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
