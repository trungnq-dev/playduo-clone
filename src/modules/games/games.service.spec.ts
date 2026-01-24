import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { GamesService } from './games.service';
import { Game } from './entities/game.entity';
import { CreateGameDto, UpdateGameDto } from './dto';

describe('GamesService', () => {
  let service: GamesService;
  let repository: Repository<Game>;

  const mockGame: Partial<Game> = {
    id: 'game-uuid-1',
    name: 'League of Legends',
    slug: 'league-of-legends',
    iconUrl: 'https://example.com/lol.png',
    description: 'A MOBA game',
    isActive: true,
    createdAt: new Date(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GamesService,
        {
          provide: getRepositoryToken(Game),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<GamesService>(GamesService);
    repository = module.get<Repository<Game>>(getRepositoryToken(Game));

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto: CreateGameDto = {
      name: 'League of Legends',
      iconUrl: 'https://example.com/lol.png',
      description: 'A MOBA game',
    };

    it('should create a game with auto-generated slug', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockGame);
      mockRepository.save.mockResolvedValue(mockGame);

      const result = await service.create(createDto);

      expect(result).toEqual(mockGame);
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        slug: 'league-of-legends',
      });
    });

    it('should throw ConflictException if slug exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockGame);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return only active games by default', async () => {
      const games = [mockGame];
      mockRepository.find.mockResolvedValue(games);

      const result = await service.findAll();

      expect(result).toEqual(games);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        order: { name: 'ASC' },
      });
    });

    it('should return all games when includeInactive is true', async () => {
      const games = [mockGame];
      mockRepository.find.mockResolvedValue(games);

      const result = await service.findAll(true);

      expect(result).toEqual(games);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { name: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a game by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockGame);

      const result = await service.findOne('game-uuid-1');

      expect(result).toEqual(mockGame);
    });

    it('should throw NotFoundException if game not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateDto: UpdateGameDto = {
      name: 'Updated Game Name',
      isActive: false,
    };

    it('should update a game successfully', async () => {
      const updatedGame = { ...mockGame, ...updateDto };
      mockRepository.findOne.mockResolvedValue(mockGame);
      mockRepository.save.mockResolvedValue(updatedGame);

      const result = await service.update('game-uuid-1', updateDto);

      expect(result).toEqual(updatedGame);
    });

    it('should throw ConflictException if updating to existing slug', async () => {
      const dto = { slug: 'existing-slug' };
      mockRepository.findOne
        .mockResolvedValueOnce(mockGame) // findOne by id
        .mockResolvedValueOnce({ id: 'another-id' }); // findOne by slug

      await expect(service.update('game-uuid-1', dto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete a game (set isActive to false)', async () => {
      mockRepository.findOne.mockResolvedValue({ ...mockGame });
      mockRepository.save.mockResolvedValue({ ...mockGame, isActive: false });

      await service.remove('game-uuid-1');

      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: false }),
      );
    });
  });
});
