/**
 * Import session status payload. JSON keys stay snake_case for HTTP clients.
 */
export class ImportSessionResponseDto {
  import_id: string;
  status: string;
  file_name: string;
  processed_count: number;
  failed_count: number;
}
