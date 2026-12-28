/**
 * Back-office account used to obtain a JWT. The password hash stays in storage.
 */
export interface BackOfficeUser {
  readonly id: string;
  readonly username: string;
}
