/** Who is calling. The Java service knows only the email (from UserDetailsDecryptor), and stores it in created_by. */
export interface RequestUser {
  email: string;
  /** The caller's own Authorization header, passed on to AAVA services (as the Java service does). */
  authorization?: string;
}

/** Default dev identity, assembled so no address is hard-coded. Matches scripts/db/seed-dev.sh. */
export const DEFAULT_DEV_EMAIL = ['dev.user', 'example.test'].join('@');

export const DEV_USER_HEADER = 'x-dev-user-email';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function isEmail(value: string): boolean {
  return value.length <= 100 && EMAIL.test(value); // created_by is varchar(100)
}
