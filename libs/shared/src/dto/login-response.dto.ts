/**
 * Login response. JSON keys stay snake_case for HTTP clients.
 */
export class LoginResponseDto {
  access_token: string;
  token_type: string;
  expires_in: number;
}
