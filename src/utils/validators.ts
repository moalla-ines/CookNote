import type { LoginInput, RegisterInput } from '@/types';

export const PASSWORD_MIN_LENGTH = 8;

// Champ → message d'erreur. Un objet vide signifie que le formulaire est valide.
export type FormErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (value === '') return "L'email est obligatoire.";
  if (!EMAIL_PATTERN.test(value)) return "L'email n'est pas valide.";
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (password === '') return 'Le mot de passe est obligatoire.';
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  return undefined;
}

export type RegisterForm = RegisterInput & { confirmPassword: string };

export function validateRegister(form: RegisterForm): FormErrors<RegisterForm> {
  const errors: FormErrors<RegisterForm> = {};
  if (form.name.trim().length < 2) errors.name = 'Le nom doit contenir au moins 2 caractères.';
  const email = validateEmail(form.email);
  if (email) errors.email = email;
  const password = validatePassword(form.password);
  if (password) errors.password = password;
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
  return errors;
}

export function validateLogin(form: LoginInput): FormErrors<LoginInput> {
  const errors: FormErrors<LoginInput> = {};
  const email = validateEmail(form.email);
  if (email) errors.email = email;
  if (form.password === '') errors.password = 'Le mot de passe est obligatoire.';
  return errors;
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
