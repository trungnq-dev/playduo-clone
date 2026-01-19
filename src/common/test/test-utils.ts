import { User } from '../../modules/users/user.entity';
import { UserRole } from '../../modules/users/enums/user-role.enum';

/**
 * Creates a mock user for testing
 */
export const createMockUser = (overrides: Partial<User> = {}): User => {
  const user = new User();
  user.id = 'test-user-id';
  user.email = 'test@example.com';
  user.username = 'testuser';
  user.password = '$2b$10$hashedpassword'; // Pre-hashed password
  user.role = UserRole.USER;
  user.isActive = true;
  user.isVerified = false;
  user.avatarUrl = '';
  user.createdAt = new Date();
  user.updatedAt = new Date();

  // Apply overrides
  Object.assign(user, overrides);

  return user;
};

/**
 * Creates a mock repository with common methods
 */
export const createMockRepository = <T = any>() => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getOne: jest.fn(),
  })),
});

/**
 * Creates a mock JWT service
 */
export const createMockJwtService = () => ({
  sign: jest.fn().mockReturnValue('mock-jwt-token'),
  signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
  verify: jest.fn(),
  verifyAsync: jest.fn(),
  decode: jest.fn(),
});

/**
 * Type for mock repository
 */
export type MockRepository<T = any> = ReturnType<typeof createMockRepository<T>>;
