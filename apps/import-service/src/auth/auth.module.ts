import { Module } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { CredentialsService } from './credentials.service';
import { UsersRepository } from './users.repository';

/**
 * Authentication feature for login and later JWT protection.
 */
@Module({
  providers: [
    {
      provide: PasswordHasher,
      useFactory: (): PasswordHasher => new PasswordHasher(),
    },
    UsersRepository,
    CredentialsService,
  ],
  exports: [CredentialsService, UsersRepository],
})
export class AuthModule {}
