import { PasswordHasher } from '@nestjs/authentication';
import { Repository } from 'typeorm';
import { BackOfficeUser } from './back-office-user';
import { SEEDED_BACK_OFFICE_USER } from './seeded-back-office-user.constant';
import { UserCredentials } from './user-credentials';
import { UserEntity } from './user.entity';
import { UsersRepository } from './users.repository';

const TEST_PASSWORD_HASHER_LOG_N = 10;

describe('UsersRepository', () => {
  let usersRepository: UsersRepository;
  let passwordHasher: PasswordHasher;
  let ormRepository: {
    count: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
  };

  beforeEach(async () => {
    passwordHasher = new PasswordHasher({
      logN: TEST_PASSWORD_HASHER_LOG_N,
    });
    ormRepository = {
      count: jest.fn().mockResolvedValue(0),
      save: jest.fn(),
      create: jest.fn((value: Partial<UserEntity>) => value),
      findOne: jest.fn(),
      update: jest.fn(),
    };
    usersRepository = new UsersRepository(
      ormRepository as unknown as Repository<UserEntity>,
      passwordHasher,
    );
    await usersRepository.onModuleInit();
  });

  it('creates the local login account when the users table is empty', () => {
    expect(ormRepository.save).toHaveBeenCalledTimes(1);
  });

  it('finds credentials by username', async () => {
    const passwordHash: string = await passwordHasher.hash(
      SEEDED_BACK_OFFICE_USER.password,
    );
    ormRepository.findOne.mockResolvedValue({
      id: 'user-1',
      username: SEEDED_BACK_OFFICE_USER.username,
      passwordHash,
    });
    const actualCredentials: UserCredentials | null =
      await usersRepository.findCredentials(SEEDED_BACK_OFFICE_USER.username);
    expect(actualCredentials?.user).toEqual({
      id: 'user-1',
      username: SEEDED_BACK_OFFICE_USER.username,
    });
  });

  it('finds a user by id', async () => {
    ormRepository.findOne.mockResolvedValue({
      id: 'user-1',
      username: SEEDED_BACK_OFFICE_USER.username,
      passwordHash: 'hash',
    });
    const actualUser: BackOfficeUser | null =
      await usersRepository.findById('user-1');
    expect(actualUser).toEqual({
      id: 'user-1',
      username: SEEDED_BACK_OFFICE_USER.username,
    });
  });

  it('returns null for an unknown username', async () => {
    ormRepository.findOne.mockResolvedValue(null);
    const actualCredentials: UserCredentials | null =
      await usersRepository.findCredentials('missing-user');
    expect(actualCredentials).toBeNull();
  });
});
