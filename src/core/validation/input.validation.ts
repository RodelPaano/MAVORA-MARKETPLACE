import { ValidationError } from "@/core/errors/app-error";

const MIN_PASSWORD_LENGTH = 12;
const MAX_DESCRIPTION_LENGTH = 500;

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const GCASH_REFERENCE_REGEX = /^[A-Za-z0-9]{10,20}$/;

/**
 * Reusable input validation for all MAVORA features.
 *
 * This file validates input format and basic constraints.
 * Feature-specific business rules belong in their UseCases.
 */
export const InputValidator = {
  requiredText(value: unknown, field: string): string {
    if (typeof value !== "string") {
      throw ValidationError(`${field} is required.`);
    }

    const trimmed = value.trim();

    if (!trimmed) {
      throw ValidationError(`${field} is required.`);
    }

    return trimmed;
  },

  optionalText(value?: unknown): string | null {
    if (value == null) return null;

    if (typeof value !== "string") {
      throw ValidationError("Text value must be a string.");
    }

    const trimmed = value.trim();

    return trimmed || null;
  },

  textMinLength(value: unknown, field: string, minLength: number): string {
    if (!Number.isInteger(minLength) || minLength < 0) {
      throw ValidationError("Minimum length must be a non-negative integer.");
    }

    const trimmed = this.requiredText(value, field);

    if (trimmed.length < minLength) {
      throw ValidationError(
        `${field} must be at least ${minLength} characters.`,
      );
    }

    return trimmed;
  },

  textMaxLength(value: unknown, field: string, maxLength: number): string {
    if (!Number.isInteger(maxLength) || maxLength < 0) {
      throw ValidationError("Maximum length must be a non-negative integer.");
    }

    const trimmed = this.requiredText(value, field);

    if (trimmed.length > maxLength) {
      throw ValidationError(
        `${field} must not exceed ${maxLength} characters.`,
      );
    }

    return trimmed;
  },

  textLength(
    value: unknown,
    field: string,
    minLength: number,
    maxLength: number,
  ): string {
    if (
      !Number.isInteger(minLength) ||
      !Number.isInteger(maxLength) ||
      minLength < 0 ||
      maxLength < minLength
    ) {
      throw ValidationError("Invalid text length limits.");
    }

    const trimmed = this.requiredText(value, field);

    if (trimmed.length < minLength || trimmed.length > maxLength) {
      throw ValidationError(
        `${field} must contain between ${minLength} and ${maxLength} characters.`,
      );
    }

    return trimmed;
  },

  description(value?: unknown): string | null {
    const trimmed = this.optionalText(value);

    if (trimmed === null) return null;

    if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
      throw ValidationError(
        `Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters.`,
      );
    }

    return trimmed;
  },

  email(value: unknown): string {
    const email = this.requiredText(value, "Email").toLowerCase();

    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      throw ValidationError("Enter a valid email address.");
    }

    return email;
  },

  password(value: unknown, minimumLength = MIN_PASSWORD_LENGTH): string {
    if (!Number.isInteger(minimumLength) || minimumLength < 1) {
      throw ValidationError("Invalid password length requirement.");
    }

    if (typeof value !== "string" || !value.trim()) {
      throw ValidationError("Password is required.");
    }

    if (value.length < minimumLength) {
      throw ValidationError(
        `Password must be at least ${minimumLength} characters.`,
      );
    }

    return value;
  },

  phone(value?: unknown, required = false): string | null {
    if (value == null || (typeof value === "string" && !value.trim())) {
      if (required) {
        throw ValidationError("Phone number is required.");
      }

      return null;
    }

    if (typeof value !== "string") {
      throw ValidationError("Phone number must be a string.");
    }

    const digits = value.replace(/[\s\-()]/g, "");

    // Philippine mobile number format: 09XXXXXXXXX.
    if (!/^09\d{9}$/.test(digits)) {
      throw ValidationError(
        "Enter a valid Philippine mobile number (09XXXXXXXXX).",
      );
    }

    return digits;
  },

  gcashReference(value?: unknown, required = false): string | null {
    if (value == null || (typeof value === "string" && !value.trim())) {
      if (required) {
        throw ValidationError("GCash reference number is required.");
      }

      return null;
    }

    if (typeof value !== "string") {
      throw ValidationError("GCash reference number must be text.");
    }

    const reference = value.trim();

    if (!GCASH_REFERENCE_REGEX.test(reference)) {
      throw ValidationError(
        "Enter a valid GCash reference number (10-20 alphanumeric characters).",
      );
    }

    return reference;
  },

  requiredGcashReference(value: unknown): string {
    const result = this.gcashReference(value, true);

    if (result === null) {
      throw ValidationError("GCash reference number is required.");
    }

    return result;
  },

  oneOf<T extends string>(
    value: unknown,
    field: string,
    allowed: readonly T[],
  ): T {
    if (allowed.length === 0) {
      throw ValidationError("Allowed values cannot be empty.");
    }

    const text = this.requiredText(value, field);

    const match = allowed.find(
      (item) => item.toLowerCase() === text.toLowerCase(),
    );

    if (!match) {
      throw ValidationError(`${field} must be one of: ${allowed.join(", ")}.`);
    }

    return match;
  },

  notEmpty<T>(list: unknown, field: string): readonly T[] {
    if (!Array.isArray(list) || list.length === 0) {
      throw ValidationError(`${field} cannot be empty.`);
    }

    return list as readonly T[];
  },

  arrayMaxLength<T>(
    list: unknown,
    field: string,
    maxLength: number,
  ): readonly T[] {
    if (!Number.isInteger(maxLength) || maxLength < 0) {
      throw ValidationError("Invalid maximum array length.");
    }

    if (!Array.isArray(list)) {
      throw ValidationError(`${field} must be a list.`);
    }

    if (list.length > maxLength) {
      throw ValidationError(
        `${field} cannot contain more than ${maxLength} items.`,
      );
    }

    return list as readonly T[];
  },
};
