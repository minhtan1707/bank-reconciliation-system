/**
 * External health payload. JSON keys stay snake_case for HTTP clients.
 */
export class HealthResponseDto {
  status: string;
  service_name: string;
}
