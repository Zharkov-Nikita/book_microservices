import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { InternalAccountService } from '../../internal/account/account.service';
import { UnauthorizedException } from '@nestjs/common';
import { REDIS_TOKEN } from '../../config/redis/redis.constant';
import { ConfigService } from '@nestjs/config';

describe('AuthService', () => {
  let service: AuthService;
  let accountService: InternalAccountService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-token'),
            signAsync: jest.fn().mockResolvedValue('mock-token'),
          },
        },
        {
          provide: InternalAccountService,
          useValue: {
            verification: jest.fn(),
            GetUsersByFilter: jest.fn().mockResolvedValue({ 
              items: [{ userId: 'mock-id', login: 'test' }], 
              total: 1 
            }),
          },
        },
        {
          provide: REDIS_TOKEN,
          useValue: { set: jest.fn(), get: jest.fn() }, // Мок для Redis
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn() }, // Мок для ConfigService
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    accountService = module.get<InternalAccountService>(InternalAccountService);
  });

  it('должен выбрасывать ошибку при неверном логине/пароле', async () => {
    // Мок говорит, что верификация не прошла
    jest.spyOn(accountService, 'verification').mockResolvedValue(false);

    const dto = { login: 'test', password: 'wrong' };

    await expect(service.login(dto as any)).rejects.toThrow(UnauthorizedException);
  });

  it('должен возвращать токены при успешном логине', async () => {
    jest.spyOn(accountService, 'verification').mockResolvedValue(true);

    const dto = { login: 'test', password: 'correct' };
    const result = await service.login(dto as any);

    expect(result).toHaveProperty('access');
    expect(result).toHaveProperty('refresh');
    expect(result.access).toBe('mock-token');
  });
});