import { PasswordHasher } from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { CredentialsService } from './credentials.service';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UsersRepository } from './users.repository';

const TEST_PASSWORD_HASHER_LOG_N = 10;

describe('CredentialsService', () => {
  let credentialsService: CredentialsService;

  beforeEach(async () => {
    const passwordHasher: PasswordHasher = new PasswordHasher({
      logN: TEST_PASSWORD_HASHER_LOG_N,
    });
    const usersRepository: UsersRepository = new UsersRepository(passwordHasher);
    await usersRepository.onModuleInit();
    credentialsService = new CredentialsService(
      usersRepository,
      passwordHasher,
    );
  });

  it('returns the seeded user when the password matches', async () => {
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      SEEDED_BACK_OFFICE_USER.username,
      SEEDED_BACK_OFFICE_USER.password,
    );
    expect(actualUser).toEqual({
      id: SEEDED_BACK_OFFICE_USER.id,
      username: SEEDED_BACK_OFFICE_USER.username,
    });
  });

  it('returns null when the password is wrong', async () => {
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      SEEDED_BACK_OFFICE_USER.username,
      'wrong-password',
    );
    expect(actualUser).toBeNull();
  });

  it('returns null when the username is unknown', async () => {
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      'missing-user',
      SEEDED_BACK_OFFICE_USER.password,
    );
    expect(actualUser).toBeNull();
  });
});
