export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  phone: string;
  block: string;
  flatNumber: string;
  verificationCode?: string;
  hideFlatNumber: boolean;
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s()-]{10,18}$/;

export const validateLoginForm = (input: LoginFormValues): ValidationResult<LoginFormValues> => {
  const errors: Record<string, string> = {};
  const email = input.email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid society email';
  }
  if (!input.password) {
    errors.password = 'Password is required';
  }
  return Object.keys(errors).length === 0
    ? { success: true, data: { email, password: input.password }, errors }
    : { success: false, errors };
};

export const validateRegisterForm = (
  input: RegisterFormValues
): ValidationResult<RegisterFormValues> => {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const block = input.block.trim();
  const flatNumber = input.flatNumber.trim();

  if (name.length < 2) errors.name = 'Full name is required';
  if (!EMAIL_REGEX.test(email)) errors.email = 'Please enter a valid email address';
  if (
    input.password.length < 12 ||
    !/[a-z]/.test(input.password) ||
    !/[A-Z]/.test(input.password) ||
    !/[0-9]/.test(input.password)
  ) {
    errors.password = 'Password must be 12+ chars with uppercase, lowercase, and a number';
  }
  if (!PHONE_REGEX.test(phone)) errors.phone = 'Enter a valid 10-digit phone number';
  if (!block) errors.block = 'Select your Tower / Block';
  if (!flatNumber) errors.flatNumber = 'Flat / Villa number is required';

  return Object.keys(errors).length === 0
    ? {
        success: true,
        data: {
          name,
          email,
          password: input.password,
          phone,
          block,
          flatNumber,
          verificationCode: input.verificationCode?.trim(),
          hideFlatNumber: Boolean(input.hideFlatNumber)
        },
        errors
      }
    : { success: false, errors };
};
