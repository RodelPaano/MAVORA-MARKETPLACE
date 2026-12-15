// Import required types and services
import { AppError, UnknownError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import {
  BiometricAvailability,
  IDeviceSecurityService,
} from "./i_device_security_service";

/**
 * Device Security Service
 * Provides secure secret storage and device biometric authentication.
 *
 * Mirrors the functionality from a cross-platform security service.
 */
export class DeviceSecurityServiceImpl implements IDeviceSecurityService {
  // Singleton pattern
  private static instance: DeviceSecurityServiceImpl;

  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): DeviceSecurityServiceImpl {
    if (!DeviceSecurityServiceImpl.instance) {
      DeviceSecurityServiceImpl.instance = new DeviceSecurityServiceImpl();
    }
    return DeviceSecurityServiceImpl.instance;
  }

  /**
   * Save a secret value securely
   * @param key - Storage key
   * @param value - Value to store
   * @throws AppError if storage fails
   */
  public async saveSecret(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value, {
        keychainService: "com.mavora.secure",
      });
    } catch (error) {
      logger.error("Error saving secure secret:", { error, key });
      if (error instanceof AppError) throw error;
      throw UnknownError(error, "Failed to save secure secret.");
    }
  }

  /**
   * Retrieve a secret value
   * @param key - Storage key
   * @returns Stored value or null if not found
   * @throws AppError if retrieval fails
   */
  public async getSecret(key: string): Promise<string | null> {
    try {
      const result = await SecureStore.getItemAsync(key, {
        keychainService: "com.mavora.secure",
      });
      return result;
    } catch (error) {
      logger.error("Error getting secure secret:", { error, key });
      if (error instanceof AppError) throw error;
      throw UnknownError(error, "Failed to retrieve secure secret.");
    }
  }

  /**
   * Delete a secret value
   * @param key - Storage key
   * @throws AppError if deletion fails
   */
  public async deleteSecret(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key, {
        keychainService: "com.mavora.secure",
      });
    } catch (error) {
      logger.error("Error deleting secure secret:", { error, key });
      if (error instanceof AppError) throw error;
      throw UnknownError(error, "Failed to delete secure secret.");
    }
  }

  /**
   * Check if biometric authentication is available
   * @returns Object indicating hardware availability and enrollment status
   * @throws AppError if check fails
   */
  public async getBiometricAvailability(): Promise<BiometricAvailability> {
    try {
      const [hasHardware, isEnrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);

      return { hasHardware, isEnrolled };
    } catch (error) {
      logger.error("Error checking biometric availability:", { error });
      if (error instanceof AppError) throw error;
      throw UnknownError(error, "Failed to check biometric availability.");
    }
  }

  /**
   * Authenticate using device biometrics
   * @param promptMessage - Message to show during authentication prompt
   * @returns True if authentication succeeded, false if failed/cancelled
   * @throws AppError if authentication setup fails
   */
  public async authenticateBiometric(promptMessage: string): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
      });
      return result.success;
    } catch (error) {
      logger.error("Error during biometric authentication:", {
        error,
        promptMessage,
      });
      if (error instanceof AppError) throw error;
      throw UnknownError(error, "Failed to authenticate with biometrics.");
    }
  }
}

// Export a singleton instance for convenience
export const deviceSecurityService = DeviceSecurityServiceImpl.getInstance();

