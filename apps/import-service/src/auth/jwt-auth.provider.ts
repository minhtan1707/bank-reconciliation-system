import { ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
} from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { UsersRepository } from './users.repository';

/**
 * Verifies bearer JWTs signed with the configured JWT_SECRET.
 */
@Injectable()
export class JwtAuthProvider extends AuthenticationProvider<BackOfficeUser> {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  /**
   * Loads the current user from a bearer token on every request.
   */
  async authenticate(
    context: ExecutionContext,
  ): Promise<{ user: BackOfficeUser } | null> {
    const header: string | undefined = this.header(context, 'authorization');
    if (!header?.startsWith('Bearer ')) {
      return null;
    }
    const user: BackOfficeUser | null = await this.loadUserFromToken(
      header.slice(7),
    );
    if (!user) {
      throw new AuthenticationError('Invalid or expired token');
    }
    return { user };
  }

  /**
   * Names the bearer challenge returned on 401 responses.
   */
  challenge(): string {
    return 'Bearer';
  }

  private async loadUserFromToken(
    token: string,
  ): Promise<BackOfficeUser | null> {
    try {
      const payload: { sub?: string } = await this.jwtService.verifyAsync(token);
      if (!payload.sub) {
        return null;
      }
      return this.usersRepository.findById(payload.sub);
    } catch {
      throw new AuthenticationError('Invalid or expired token');
    }
  }
}
