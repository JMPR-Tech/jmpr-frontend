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
  enabled: boolean;
  startTime: string;
  endTime: string;
  selectedDays: number[];
};

type PreferencesContextValue = {
  protectionEnabled: boolean;
  setProtectionEnabled: Dispatch<SetStateAction<boolean>>;
  pixPauseEnabled: boolean;
  setPixPauseEnabled: Dispatch<SetStateAction<boolean>>;
  protectionSchedule: ProtectionSchedulePreference;
  setProtectionSchedule: Dispatch<
    SetStateAction<ProtectionSchedulePreference>
  >;
  hideBalances: boolean;
  setHideBalances: Dispatch<SetStateAction<boolean>>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [protectionEnabled, setProtectionEnabled] = useState(
    securityMockData.protectionEnabled,
  );
  const [pixPauseEnabled, setPixPauseEnabled] = useState(
    securityMockData.pixPauseEnabled,
  );
  const [protectionSchedule, setProtectionSchedule] =
    useState<ProtectionSchedulePreference>(() => ({
      ...securityMockData.schedule,
      selectedDays: [...securityMockData.schedule.selectedDays],
    }));
  const [hideBalances, setHideBalances] = useState(false);

  return (
    <PreferencesContext.Provider
      value={{
        protectionEnabled,
        setProtectionEnabled,
        pixPauseEnabled,
        setPixPauseEnabled,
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
