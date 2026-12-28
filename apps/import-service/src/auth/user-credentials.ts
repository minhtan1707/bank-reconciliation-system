import { BackOfficeUser } from './back-office-user';

/**
 * Stored credentials for password verification. Callers outside the repository
 * receive only the user after a successful check.
 */
export interface UserCredentials {
  readonly user: BackOfficeUser;
  readonly passwordHash: string;
}
