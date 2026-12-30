import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginResponseDto } from '@app/shared';
import { CredentialsService } from './credentials.service';
import { LoginDto } from './dto/login.dto';
import { BackOfficeUser } from './back-office-user';

const DEFAULT_TOKEN_TTL_SECONDS = 3600;
const TOKEN_TYPE_BEARER = 'Bearer';

/**
 * Issues JWTs after a successful back-office login.
 */
@Injectable()
export class AuthService {
  private readonly logger: Logger = new Logger(AuthService.name);

  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Verifies credentials and returns a bearer token.
   */
  async login(input: LoginDto): Promise<LoginResponseDto> {
    const user: BackOfficeUser | null = await this.credentialsService.verify(
      input.username,
      input.password,
    );
    if (!user) {
      this.logger.warn('Login failed: invalid username or password');
      throw new UnauthorizedException('Invalid username or password');
    }
    const expiresIn: number = this.getExpiresInSeconds();
    const accessToken: string = await this.jwtService.signAsync(
      { sub: user.id, username: user.username },
      { expiresIn },
    );
    this.logger.log(`Login succeeded for user ${user.username}`);
    return {
      access_token: accessToken,
      token_type: TOKEN_TYPE_BEARER,
      expires_in: expiresIn,
    };
  }

  private getExpiresInSeconds(): number {
    const configured: string | undefined =
      this.configService.get<string>('JWT_EXPIRES_IN');
    if (!configured) {
      return DEFAULT_TOKEN_TTL_SECONDS;
    }
    if (configured.endsWith('h')) {
      return Number(configured.slice(0, -1)) * 3600;
    }
    const parsed: number = Number(configured);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
    return DEFAULT_TOKEN_TTL_SECONDS;
  }
}
