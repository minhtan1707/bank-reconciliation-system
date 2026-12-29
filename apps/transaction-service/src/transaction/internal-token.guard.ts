import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { INTERNAL_TOKEN_HEADER } from '@app/shared';
import { timingSafeEqual } from 'node:crypto';
import { Request } from 'express';

/**
 * Rejects internal write calls that do not present INTERNAL_SERVICE_TOKEN.
 */
@Injectable()
export class InternalTokenGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Allows the request only when the internal token header matches.
   */
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest<Request>();
    const actualToken: string | undefined = request.header(
      INTERNAL_TOKEN_HEADER,
    );
    const expectedToken: string = this.configService.getOrThrow<string>(
      'INTERNAL_SERVICE_TOKEN',
    );
    if (!actualToken || !this.isTokenMatch(actualToken, expectedToken)) {
      throw new UnauthorizedException('Invalid internal service token');
    }
    return true;
  }

  private isTokenMatch(actualToken: string, expectedToken: string): boolean {
    const actualBuffer: Buffer = Buffer.from(actualToken);
    const expectedBuffer: Buffer = Buffer.from(expectedToken);
    if (actualBuffer.length !== expectedBuffer.length) {
      return false;
    }
    return timingSafeEqual(actualBuffer, expectedBuffer);
  }
}
