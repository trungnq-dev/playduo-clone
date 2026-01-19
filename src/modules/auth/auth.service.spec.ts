import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import {
  BusinessException,
  UnauthorizedException,
} from '../../common/exceptions/business.exception';
import {
  createMockUser,
  createMockJwtService,
} from '../../common/test/test-utils';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = createMockUser();

  beforeEach(async () => {
    const mockUsersService = {
      create: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
    };

    const mockJwtService = createMockJwtService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'newuser@example.com',
      password: 'password123',
      username: 'newuser',
    };

    it('should create user and return auth response with JWT', async () => {
      const newUser = createMockUser({
        email: registerDto.email,
        username: registerDto.username,
      });
      usersService.create.mockResolvedValue(newUser);

      const result = await authService.register(registerDto);

      expect(usersService.create).toHaveBeenCalledWith(registerDto);
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: newUser.id,
        email: newUser.email,
        role: newUser.role,
      });
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe(registerDto.email);
    });

    it('should propagate BusinessException from UsersService', async () => {
      usersService.create.mockRejectedValue(
        new BusinessException('Email already exists'),
      );

      await expect(authService.register(registerDto)).rejects.toThrow(
        BusinessException,
      );
    });
  });

  describe('login', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'correctpassword',
    };

    it('should return auth response for valid credentials', async () => {
      const user = createMockUser();
      user.validatePassword = jest.fn().mockResolvedValue(true);
      usersService.findByEmail.mockResolvedValue(user);

      const result = await authService.login(loginDto);

      expect(usersService.findByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(jwtService.sign).toHaveBeenCalled();
      expect(result).toHaveProperty('access_token');
      expect(result.user.email).toBe(user.email);
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      const user = createMockUser();
      user.validatePassword = jest.fn().mockResolvedValue(false);
      usersService.findByEmail.mockResolvedValue(user);

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw BusinessException for inactive account', async () => {
      const inactiveUser = createMockUser({ isActive: false });
      inactiveUser.validatePassword = jest.fn().mockResolvedValue(true);
      usersService.findByEmail.mockResolvedValue(inactiveUser);

      await expect(authService.login(loginDto)).rejects.toThrow(
        BusinessException,
      );
    });
  });

  describe('validateUser', () => {
    it('should return user for valid credentials', async () => {
      const user = createMockUser();
      user.validatePassword = jest.fn().mockResolvedValue(true);
      usersService.findByEmail.mockResolvedValue(user);

      const result = await authService.validateUser(
        'test@example.com',
        'password',
      );

      expect(result).toBe(user);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        authService.validateUser('notfound@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw BusinessException for inactive user', async () => {
      const inactiveUser = createMockUser({ isActive: false });
      usersService.findByEmail.mockResolvedValue(inactiveUser);

      await expect(
        authService.validateUser('test@example.com', 'password'),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe('validateToken', () => {
    it('should return user for valid payload', async () => {
      const user = createMockUser();
      usersService.findById.mockResolvedValue(user);

      const payload = { sub: user.id, email: user.email, role: user.role };
      const result = await authService.validateToken(payload);

      expect(usersService.findById).toHaveBeenCalledWith(user.id);
      expect(result).toBe(user);
    });

    it('should throw UnauthorizedException for inactive user', async () => {
      const inactiveUser = createMockUser({ isActive: false });
      usersService.findById.mockResolvedValue(inactiveUser);

      const payload = {
        sub: inactiveUser.id,
        email: inactiveUser.email,
        role: inactiveUser.role,
      };

      await expect(authService.validateToken(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
