import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { LoginResponseDto } from '@app/shared';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

/**
 * Public login API for back-office clients.
 */
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Issues a JWT for a valid back-office user.
   */
  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(body);
  }
}
