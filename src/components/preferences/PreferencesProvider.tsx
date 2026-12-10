"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { securityMockData } from "@/mocks/securityMockData";

export type ProtectionSchedulePreference = {
  startTime: string;
  endTime: string;
};

type PreferencesContextValue = {
  modoProtecaoAtivo: boolean;
  setModoProtecaoAtivo: Dispatch<SetStateAction<boolean>>;
  pixPauseEnabled: boolean;
  protectionSchedule: ProtectionSchedulePreference;
  setProtectionSchedule: Dispatch<
    SetStateAction<ProtectionSchedulePreference>
  >;
  hideBalances: boolean;
  setHideBalances: Dispatch<SetStateAction<boolean>>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [modoProtecaoAtivo, setModoProtecaoAtivo] = useState(
    securityMockData.modoProtecaoAtivo,
  );
  const [protectionSchedule, setProtectionSchedule] =
    useState<ProtectionSchedulePreference>(securityMockData.schedule);
  const [hideBalances, setHideBalances] = useState(false);

  return (
    <PreferencesContext.Provider
      value={{
        modoProtecaoAtivo,
        setModoProtecaoAtivo,
        pixPauseEnabled: modoProtecaoAtivo,
        protectionSchedule,
        setProtectionSchedule,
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
