import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './user.entity';
import {
  BusinessException,
  EntityNotFoundException,
} from '../../common/exceptions/business.exception';
import { createMockUser, createMockRepository } from '../../common/test/test-utils';

describe('UsersService', () => {
  let usersService: UsersService;
  let userRepository: ReturnType<typeof createMockRepository>;

  beforeEach(async () => {
    userRepository = createMockRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepository,
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const registerDto = {
      email: 'newuser@example.com',
      password: 'password123',
      username: 'newuser',
    };

    it('should create user successfully when email and username are unique', async () => {
      const newUser = createMockUser({
        email: registerDto.email,
        username: registerDto.username,
      });

      userRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(newUser);
      userRepository.save.mockResolvedValue(newUser);

      const result = await usersService.create(registerDto);

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: [
          { email: registerDto.email },
          { username: registerDto.username },
        ],
      });
      expect(userRepository.create).toHaveBeenCalledWith(registerDto);
      expect(userRepository.save).toHaveBeenCalled();
      expect(result.email).toBe(registerDto.email);
    });

    it('should throw BusinessException when email already exists', async () => {
      const existingUser = createMockUser({ email: registerDto.email });
      userRepository.findOne.mockResolvedValue(existingUser);

      await expect(usersService.create(registerDto)).rejects.toThrow(
        BusinessException,
      );
      await expect(usersService.create(registerDto)).rejects.toThrow(
        'Email already exists',
      );
    });

    it('should throw BusinessException when username already exists', async () => {
      const existingUser = createMockUser({
        email: 'other@example.com',
        username: registerDto.username,
      });
      userRepository.findOne.mockResolvedValue(existingUser);

      await expect(usersService.create(registerDto)).rejects.toThrow(
        BusinessException,
      );
      await expect(usersService.create(registerDto)).rejects.toThrow(
        'Username already exists',
      );
    });
  });

  describe('findByEmail', () => {
    it('should return user when found', async () => {
      const user = createMockUser();
      userRepository.findOne.mockResolvedValue(user);

      const result = await usersService.findByEmail('test@example.com');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toBe(user);
    });

    it('should return null when user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await usersService.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      const user = createMockUser({ id: 'user-123' });
      userRepository.findOne.mockResolvedValue(user);

      const result = await usersService.findById('user-123');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'user-123' },
      });
      expect(result).toBe(user);
    });

    it('should throw EntityNotFoundException when user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(usersService.findById('nonexistent-id')).rejects.toThrow(
        EntityNotFoundException,
      );
    });
  });

  describe('findByUsername', () => {
    it('should return user when found', async () => {
      const user = createMockUser({ username: 'testuser' });
      userRepository.findOne.mockResolvedValue(user);

      const result = await usersService.findByUsername('testuser');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { username: 'testuser' },
      });
      expect(result).toBe(user);
    });

    it('should return null when user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await usersService.findByUsername('nonexistent');

      expect(result).toBeNull();
    });
  });
});
