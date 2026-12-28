import { PasswordHasher } from '@nestjs/authentication';
import { BackOfficeUser } from './back-office-user';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UserCredentials } from './user-credentials';
import { UsersRepository } from './users.repository';

const TEST_PASSWORD_HASHER_LOG_N = 10;

describe('UsersRepository', () => {
  let usersRepository: UsersRepository;
  let passwordHasher: PasswordHasher;

  beforeEach(async () => {
    passwordHasher = new PasswordHasher({
      logN: TEST_PASSWORD_HASHER_LOG_N,
    });
    usersRepository = new UsersRepository(passwordHasher);
    await usersRepository.onModuleInit();
  });

  it('finds seeded credentials by username', async () => {
    const actualCredentials: UserCredentials | null =
      usersRepository.findCredentials(SEEDED_BACK_OFFICE_USER.username);
    expect(actualCredentials?.user).toEqual({
      id: SEEDED_BACK_OFFICE_USER.id,
      username: SEEDED_BACK_OFFICE_USER.username,
    });
    const isSeedPasswordValid: boolean = await passwordHasher.verify(
      SEEDED_BACK_OFFICE_USER.password,
      actualCredentials?.passwordHash,
    );
    expect(isSeedPasswordValid).toBe(true);
  });

  it('finds the seeded user by id', () => {
    const actualUser: BackOfficeUser | null = usersRepository.findById(
      SEEDED_BACK_OFFICE_USER.id,
    );
    expect(actualUser).toEqual({
      id: SEEDED_BACK_OFFICE_USER.id,
      username: SEEDED_BACK_OFFICE_USER.username,
    });
  });

  it('returns null for an unknown username', () => {
    const actualCredentials: UserCredentials | null =
      usersRepository.findCredentials('missing-user');
    expect(actualCredentials).toBeNull();
  });
});
