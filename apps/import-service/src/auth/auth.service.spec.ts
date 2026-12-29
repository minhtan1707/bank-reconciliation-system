import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { CredentialsService } from './credentials.service';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';

describe('AuthService', () => {
  let authService: AuthService;
  let credentialsService: { verify: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(() => {
    credentialsService = { verify: jest.fn() };
    jwtService = { signAsync: jest.fn().mockResolvedValue('signed-token') };
    const configService: ConfigService = {
      get: (): string => '1h',
    } as unknown as ConfigService;
    authService = new AuthService(
      credentialsService as unknown as CredentialsService,
      jwtService as unknown as JwtService,
      configService,
    );
  });

  it('returns a bearer token for valid credentials', async () => {
    credentialsService.verify.mockResolvedValue({
      id: 'user-1',
      username: SEEDED_BACK_OFFICE_USER.username,
    });
    const actualResponse = await authService.login({
      username: SEEDED_BACK_OFFICE_USER.username,
      password: SEEDED_BACK_OFFICE_USER.password,
    });
    expect(actualResponse).toEqual({
      access_token: 'signed-token',
      token_type: 'Bearer',
      expires_in: 3600,
    });
  });

  it('rejects invalid credentials without revealing the field', async () => {
    credentialsService.verify.mockResolvedValue(null);
    await expect(
      authService.login({
        username: SEEDED_BACK_OFFICE_USER.username,
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
