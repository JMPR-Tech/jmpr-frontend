import { z } from "zod";
import { validationMessages } from "./messages";

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function isValidCpf(value: string) {
  const cpf = digitsOnly(value);
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
    return false;
  }

  let sum = 0;
  for (let index = 0; index < 9; index += 1) {
    sum += Number(cpf[index]) * (10 - index);
  }
  let check = (sum * 10) % 11;
  if (check === 10) check = 0;
  if (check !== Number(cpf[9])) return false;

  sum = 0;
  for (let index = 0; index < 10; index += 1) {
    sum += Number(cpf[index]) * (11 - index);
  }
  check = (sum * 10) % 11;
  if (check === 10) check = 0;
  return check === Number(cpf[10]);
}

export function parseBrazilianCurrency(value: string) {
  const normalized = value.trim().replace(/\./g, "").replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  const [whole, fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
}

export const emailSchema = z
  .string()
  .trim()
  .min(1, validationMessages.required)
  .email(validationMessages.email);

export const cpfSchema = z
  .string()
  .trim()
  .min(1, validationMessages.required)
  .refine(isValidCpf, validationMessages.cpf);

export const phoneSchema = z
  .string()
  .trim()
  .min(1, validationMessages.required)
  .refine((value) => /^\(?\d{2}\)?[\s-]?\d{4,5}-?\d{4}$/.test(value), validationMessages.phone);

export const moneySchema = ({
  minCents = 1,
  maxCents = 50_000_00,
}: { minCents?: number; maxCents?: number } = {}) =>
  z
    .string()
    .trim()
    .min(1, validationMessages.amountRequired)
    .refine((value) => {
      const cents = parseBrazilianCurrency(value);
      return cents !== null;
    }, validationMessages.amountDecimals)
    .refine((value) => {
      const cents = parseBrazilianCurrency(value);
      return cents === null || cents > 0;
    }, validationMessages.amountPositive)
    .refine((value) => {
      const cents = parseBrazilianCurrency(value);
      return cents === null || cents >= minCents;
    }, validationMessages.amountMin)
    .refine((value) => {
      const cents = parseBrazilianCurrency(value);
      return cents === null || cents <= maxCents;
    }, validationMessages.amountMax);

export const messageSchema = z
  .string()
  .trim()
  .min(1, validationMessages.messageRequired)
  .max(500, validationMessages.messageMax);
