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

export const CPF_RULE_MESSAGE = "Informe um CPF válido.";

export function formatCpf(value: string) {
  const digits = digitsOnly(value).slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function isValidCpf(value: string) {
  const cpf = digitsOnly(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  const calculateDigit = (length: number) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) {
      sum += Number(cpf[index]) * (length + 1 - index);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return (
    calculateDigit(9) === Number(cpf[9]) &&
    calculateDigit(10) === Number(cpf[10])
  );
}

export const PHONE_RULE_MESSAGE = "Informe um celular com DDD válido.";

export function phoneDigits(value: string) {
  const digits = digitsOnly(value);
  return digits.length > 11 && digits.startsWith("55")
    ? digits.slice(2, 13)
    : digits.slice(0, 11);
}

export function formatPhone(value: string) {
  const digits = phoneDigits(value);
  if (digits.length <= 2) {
    return digits ? `(${digits}` : "";
  }
  const subscriber = digits.slice(2);
  if (subscriber.length <= 4) {
    return `(${digits.slice(0, 2)}) ${subscriber}`;
  }
  const subscriberDigits = digits.length > 10 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${subscriber.slice(0, subscriberDigits)}-${subscriber.slice(subscriberDigits)}`;
}

export function isValidPhone(value: string) {
  return [10, 11].includes(phoneDigits(value).length);
}
