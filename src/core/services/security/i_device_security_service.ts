export type BiometricAvailability = {
  hasHardware: boolean;
  isEnrolled: boolean;
};

export interface IDeviceSecurityService {
  saveSecret(key: string, value: string): Promise<void>;

  getSecret(key: string): Promise<string | null>;

  deleteSecret(key: string): Promise<void>;

  getBiometricAvailability(): Promise<BiometricAvailability>;

  authenticateBiometric(promptMessage: string): Promise<boolean>;
}