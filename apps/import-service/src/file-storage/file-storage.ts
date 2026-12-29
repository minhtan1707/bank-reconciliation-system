import { Readable } from 'node:stream';
import { SaveFileInput } from './save-file.input';

/**
 * Storage operations used by import session and worker code.
 */
export abstract class FileStorage {
  abstract save(input: SaveFileInput): Promise<string>;
  abstract open(storageKey: string): Promise<Readable>;
  abstract delete(storageKey: string): Promise<void>;
}
