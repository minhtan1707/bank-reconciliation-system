import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CredentialsService } from './credentials.service';
import { JwtAuthProvider } from './jwt-auth.provider';
import { UserEntity } from './user.entity';
import { UsersRepository } from './users.repository';

/**
 * Authentication feature for login and JWT protection.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: PasswordHasher,
      useFactory: (): PasswordHasher => new PasswordHasher(),
    },
    UsersRepository,
    CredentialsService,
    AuthService,
    JwtAuthProvider,
  ],
  exports: [CredentialsService, UsersRepository],
})
export class AuthModule {}
