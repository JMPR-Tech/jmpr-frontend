"use client";

import { formatCurrency } from "@/features/statement/statementFormatting";
import { usePreferences } from "@/components/preferences/PreferencesProvider";

type MoneyAmountProps = {
  value: number;
  className?: string;
};

export function MoneyAmount({ value, className }: MoneyAmountProps) {
  const { hideBalances } = usePreferences();

  return (
    <span className={className}>
      {hideBalances ? "••••••" : formatCurrency(value)}
    </span>
  );
}
