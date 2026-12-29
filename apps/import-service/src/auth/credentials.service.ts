import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { UserCredentials } from './user-credentials';
import { UsersRepository } from './users.repository';

/**
 * Verifies back-office credentials without revealing whether the username exists.
 */
@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * Returns the user when the password matches, otherwise null.
   */
  async verify(
    username: string,
    password: string,
  ): Promise<BackOfficeUser | null> {
    const found: UserCredentials | null =
      await this.usersRepository.findCredentials(username);
    const isValid: boolean = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!isValid || !found) {
      return null;
    }
    await this.rehashPasswordIfNeeded({
      userId: found.user.id,
      password,
      passwordHash: found.passwordHash,
    });
    return found.user;
  }

  private async rehashPasswordIfNeeded(input: {
    readonly userId: string;
    readonly password: string;
    readonly passwordHash: string;
  }): Promise<void> {
    if (!this.passwordHasher.needsRehash(input.passwordHash)) {
      return;
    }
    const nextHash: string = await this.passwordHasher.hash(input.password);
    await this.usersRepository.updatePasswordHash(input.userId, nextHash);
  }
}
