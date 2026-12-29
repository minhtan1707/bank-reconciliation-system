/**
 * Immediate import accept response. JSON keys stay snake_case for HTTP clients.
 */
export class ImportAcceptedResponseDto {
  import_id: string;
  status: string;
  file_name: string;
}
