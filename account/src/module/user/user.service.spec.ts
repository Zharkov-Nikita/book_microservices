import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { UserRepository } from './user.repository';
import { ConflictException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { REDIS_TOKEN } from '../../config/redis/redis.constant';
import { KafkaService } from '../../config/kafka/kafka.service';

// Мокаем Redis, чтобы тест не пытался подключиться к реальной базе
jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    del: jest.fn(),
  }));
});

describe('UserService', () => {
  let service: UserService;
  let repository: UserRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: {
            checkExistUser: jest.fn(),
            createUser: jest.fn(),
          },
        },
        {
          provide: REDIS_TOKEN,
          useValue: { del: jest.fn() },
        },
        {
          provide: KafkaService,
          useValue: { produce: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    repository = module.get<UserRepository>(UserRepository);
  });

  it('должен выбрасывать ошибку, если пользователь уже существует', async () => {
    // Говорим моку, что пользователь уже есть
    jest.spyOn(repository, 'checkExistUser').mockResolvedValue(true);

    const dto = { login: 'test', phone: '123', password: 'pwd', firstName: 'A', lastName: 'B' };

    await expect(service.create(dto as any)).rejects.toThrow(ConflictException);
  });

  it('должен успешно создавать пользователя', async () => {
    jest.spyOn(repository, 'checkExistUser').mockResolvedValue(false);
    jest.spyOn(repository, 'createUser').mockResolvedValue(undefined);

    const dto = { login: 'test', phone: '123', password: 'pwd', firstName: 'A', lastName: 'B' };

    await expect(service.create(dto as any)).resolves.not.toThrow();
    expect(repository.createUser).toHaveBeenCalled();
  });
});