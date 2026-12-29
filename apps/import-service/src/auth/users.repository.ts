import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { Repository } from 'typeorm';
import { BackOfficeUser } from './back-office-user';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UserCredentials } from './user-credentials';
import { UserEntity } from './user.entity';

/**
 * PostgreSQL back-office user store. Seeds the local login account when empty.
 */
@Injectable()
export class UsersRepository implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * Creates the local back-office login account when the users table is empty.
   */
  async onModuleInit(): Promise<void> {
    const userCount: number = await this.usersRepository.count();
    if (userCount > 0) {
      return;
    }
    const passwordHash: string = await this.passwordHasher.hash(
      SEEDED_BACK_OFFICE_USER.password,
    );
    await this.usersRepository.save(
      this.usersRepository.create({
        username: SEEDED_BACK_OFFICE_USER.username,
        passwordHash,
      }),
    );
  }

  /**
   * Loads credentials for password verification.
   */
  async findCredentials(username: string): Promise<UserCredentials | null> {
    const found: UserEntity | null = await this.usersRepository.findOne({
      where: { username },
    });
    if (!found) {
      return null;
    }
    return {
      user: this.toBackOfficeUser(found),
      passwordHash: found.passwordHash,
    };
  }

  /**
   * Loads a user by id after a token is verified.
   */
  async findById(userId: string): Promise<BackOfficeUser | null> {
    const found: UserEntity | null = await this.usersRepository.findOne({
      where: { id: userId },
    });
    if (!found) {
      return null;
    }
    return this.toBackOfficeUser(found);
  }

  /**
   * Replaces the stored password hash after a successful login rehash.
   */
  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.usersRepository.update({ id: userId }, { passwordHash });
  }

  private toBackOfficeUser(user: UserEntity): BackOfficeUser {
    return {
      id: user.id,
      username: user.username,
    };
  }
}
