import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { PreferencesProvider } from "@/components/preferences/PreferencesProvider";

export function renderWithProviders(ui: ReactElement) {
  return render(<PreferencesProvider>{ui}</PreferencesProvider>);
}
