import { PasswordHasher } from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { CredentialsService } from './credentials.service';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UsersRepository } from './users.repository';

const TEST_PASSWORD_HASHER_LOG_N = 10;

describe('CredentialsService', () => {
  let credentialsService: CredentialsService;
  let usersRepository: {
    findCredentials: jest.Mock;
    updatePasswordHash: jest.Mock;
  };
  let passwordHasher: PasswordHasher;
  const seededUser: BackOfficeUser = {
    id: 'user-1',
    username: SEEDED_BACK_OFFICE_USER.username,
  };

  beforeEach(async () => {
    passwordHasher = new PasswordHasher({
      logN: TEST_PASSWORD_HASHER_LOG_N,
    });
    const passwordHash: string = await passwordHasher.hash(
      SEEDED_BACK_OFFICE_USER.password,
    );
    usersRepository = {
      findCredentials: jest.fn().mockResolvedValue({
        user: seededUser,
        passwordHash,
      }),
      updatePasswordHash: jest.fn(),
    };
    credentialsService = new CredentialsService(
      usersRepository as unknown as UsersRepository,
      passwordHasher,
    );
  });

  it('returns the seeded user when the password matches', async () => {
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      SEEDED_BACK_OFFICE_USER.username,
      SEEDED_BACK_OFFICE_USER.password,
    );
    expect(actualUser).toEqual(seededUser);
  });

  it('returns null when the password is wrong', async () => {
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      SEEDED_BACK_OFFICE_USER.username,
      'wrong-password',
    );
    expect(actualUser).toBeNull();
  });

  it('returns null when the username is unknown', async () => {
    usersRepository.findCredentials.mockResolvedValue(null);
    const actualUser: BackOfficeUser | null = await credentialsService.verify(
      'missing-user',
      SEEDED_BACK_OFFICE_USER.password,
    );
    expect(actualUser).toBeNull();
  });
});
