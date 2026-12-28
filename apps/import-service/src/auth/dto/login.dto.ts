import { IsNotEmpty, IsString } from 'class-validator';

/**
 * Login request body. External JSON uses snake_case field names.
 */
export class LoginDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
