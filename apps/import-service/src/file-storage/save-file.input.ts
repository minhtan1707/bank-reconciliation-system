import { Readable } from 'node:stream';

/**
 * Input for saving an uploaded import file.
 */
export interface SaveFileInput {
  readonly importId: string;
  readonly fileName: string;
  readonly stream: Readable;
}
