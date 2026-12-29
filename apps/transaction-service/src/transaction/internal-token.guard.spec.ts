import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InternalTokenGuard } from './internal-token.guard';

describe('InternalTokenGuard', () => {
  const expectedToken = 'change-me-internal-token';
  let guard: InternalTokenGuard;

  beforeEach(() => {
    const configService: ConfigService = {
      getOrThrow: (): string => expectedToken,
    } as unknown as ConfigService;
    guard = new InternalTokenGuard(configService);
  });

  it('allows a matching internal token', () => {
    const actualResult: boolean = guard.canActivate(
      createContext(expectedToken),
    );
    expect(actualResult).toBe(true);
  });

  it('rejects a missing internal token', () => {
    expect(() => guard.canActivate(createContext(undefined))).toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a wrong internal token', () => {
    expect(() => guard.canActivate(createContext('wrong-token'))).toThrow(
      UnauthorizedException,
    );
  });
});

function createContext(token: string | undefined): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        header: (): string | undefined => token,
      }),
    }),
  } as unknown as ExecutionContext;
}
