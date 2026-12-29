import { ConfigService } from '@nestjs/config';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { LocalDiskFileStorage } from './local-disk-file-storage';

describe('LocalDiskFileStorage', () => {
  let storageRoot: string;
  let storage: LocalDiskFileStorage;

  beforeEach(async () => {
    storageRoot = await mkdtemp(join(tmpdir(), 'import-storage-'));
    const configService: ConfigService = {
      get: (): string => storageRoot,
    } as unknown as ConfigService;
    storage = new LocalDiskFileStorage(configService);
    await storage.onModuleInit();
  });

  afterEach(async () => {
    await rm(storageRoot, { recursive: true, force: true });
  });

  it('saves and opens a file through a storage key', async () => {
    const inputStream: Readable = Readable.from(['date,content,amount,type\n']);
    const actualKey: string = await storage.save({
      importId: 'import-1',
      fileName: 'transactions.csv',
      stream: inputStream,
    });
    const openedStream: Readable = await storage.open(actualKey);
    const actualContents: string = await readOpenedFile(openedStream);
    const savedFile: string = await readFile(
      join(storageRoot, 'import-1', 'transactions.csv'),
      'utf8',
    );
    expect(actualContents).toBe('date,content,amount,type\n');
    expect(savedFile).toBe('date,content,amount,type\n');
  });
});

async function readOpenedFile(stream: Readable): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}
