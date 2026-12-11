export const PASSWORD_LENGTH = 8;

export const PASSWORD_RULE_MESSAGE =
  "A senha deve conter exatamente 8 dígitos numéricos.";

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function sanitizePassword(value: string) {
  return digitsOnly(value).slice(0, PASSWORD_LENGTH);
}

export function isValidPassword(value: string) {
  return /^\d{8}$/.test(value);
}
