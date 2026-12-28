import { API_PREFIX } from '../constants/api-prefix.constant';

/**
 * Builds a versioned API path for a resource.
 */
export function generateApiPath(resourceName: string): string {
  return `/${API_PREFIX}/${resourceName}`;
}
