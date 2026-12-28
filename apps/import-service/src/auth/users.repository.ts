import { Injectable, OnModuleInit } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UserCredentials } from './user-credentials';

/**
 * In-memory back-office user store. The first implementation seeds one local account.
 */
@Injectable()
export class UsersRepository implements OnModuleInit {
  private readonly usersByUsername: Map<string, UserCredentials> = new Map();
  private readonly usersById: Map<string, BackOfficeUser> = new Map();

  constructor(private readonly passwordHasher: PasswordHasher) {}

  /**
   * Hashes and stores the seeded local back-office user.
   */
  async onModuleInit(): Promise<void> {
    const passwordHash: string = await this.passwordHasher.hash(
      SEEDED_BACK_OFFICE_USER.password,
    );
    const user: BackOfficeUser = {
      id: SEEDED_BACK_OFFICE_USER.id,
      username: SEEDED_BACK_OFFICE_USER.username,
    };
    this.saveCredentials({ user, passwordHash });
  }

  /**
   * Loads credentials for password verification.
   */
  findCredentials(username: string): UserCredentials | null {
    return this.usersByUsername.get(username) ?? null;
  }

  /**
   * Loads a user by id after a token is verified.
   */
  findById(userId: string): BackOfficeUser | null {
    return this.usersById.get(userId) ?? null;
  }

  /**
   * Replaces the stored password hash after a successful login rehash.
   */
  updatePasswordHash(userId: string, passwordHash: string): void {
    const user: BackOfficeUser | undefined = this.usersById.get(userId);
    if (!user) {
      return;
    }
    this.saveCredentials({ user, passwordHash });
  }

  private saveCredentials(credentials: UserCredentials): void {
    this.usersByUsername.set(credentials.user.username, credentials);
    this.usersById.set(credentials.user.id, credentials.user);
  }
}
