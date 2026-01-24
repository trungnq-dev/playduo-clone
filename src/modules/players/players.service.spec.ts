import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { PlayersService } from './players.service';
import { PlayerProfile } from './entities/player-profile.entity';
import { PlayerGame } from './entities/player-game.entity';
import { GamesService } from '../games/games.service';
import { CreatePlayerProfileDto, UpdatePlayerProfileDto, AddPlayerGameDto } from './dto';

describe('PlayersService', () => {
  let service: PlayersService;
  let playerProfileRepository: Repository<PlayerProfile>;
  let playerGameRepository: Repository<PlayerGame>;
  let gamesService: GamesService;

  const mockUser = {
    id: 'user-uuid-1',
    email: 'player@test.com',
    username: 'testplayer',
  };

  const mockPlayerProfile: Partial<PlayerProfile> = {
    id: 'profile-uuid-1',
    userId: 'user-uuid-1',
    bio: 'Pro gamer',
    hourlyRate: 100000,
    totalOrders: 0,
    rating: 0,
    totalReviews: 0,
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockGame = {
    id: 'game-uuid-1',
    name: 'League of Legends',
    slug: 'league-of-legends',
  };

  const mockPlayerGame: Partial<PlayerGame> = {
    id: 'player-game-uuid-1',
    playerId: 'profile-uuid-1',
    gameId: 'game-uuid-1',
    rank: 'Diamond',
    achievements: 'Top 100',
  };

  const mockProfileRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockPlayerGameRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockGamesService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlayersService,
        {
          provide: getRepositoryToken(PlayerProfile),
          useValue: mockProfileRepository,
        },
        {
          provide: getRepositoryToken(PlayerGame),
          useValue: mockPlayerGameRepository,
        },
        {
          provide: GamesService,
          useValue: mockGamesService,
        },
      ],
    }).compile();

    service = module.get<PlayersService>(PlayersService);
    playerProfileRepository = module.get<Repository<PlayerProfile>>(
      getRepositoryToken(PlayerProfile),
    );
    playerGameRepository = module.get<Repository<PlayerGame>>(
      getRepositoryToken(PlayerGame),
    );
    gamesService = module.get<GamesService>(GamesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createProfile', () => {
    const createDto: CreatePlayerProfileDto = {
      bio: 'Pro gamer',
      hourlyRate: 100000,
    };

    it('should create a player profile', async () => {
      mockProfileRepository.findOne.mockResolvedValue(null);
      mockProfileRepository.create.mockReturnValue(mockPlayerProfile);
      mockProfileRepository.save.mockResolvedValue(mockPlayerProfile);

      const result = await service.createProfile('user-uuid-1', createDto);

      expect(result).toEqual(mockPlayerProfile);
      expect(mockProfileRepository.create).toHaveBeenCalledWith({
        userId: 'user-uuid-1',
        ...createDto,
      });
    });

    it('should throw ConflictException if profile exists', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);

      await expect(
        service.createProfile('user-uuid-1', createDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('updateProfile', () => {
    const updateDto: UpdatePlayerProfileDto = {
      bio: 'Updated bio',
      isAvailable: false,
    };

    it('should update player profile', async () => {
      const updatedProfile = { ...mockPlayerProfile, ...updateDto };
      mockProfileRepository.findOne.mockResolvedValue({ ...mockPlayerProfile });
      mockProfileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.updateProfile('user-uuid-1', updateDto);

      expect(result).toEqual(updatedProfile);
    });

    it('should throw NotFoundException if profile not found', async () => {
      mockProfileRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateProfile('user-uuid-1', updateDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return a player profile by id', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);

      const result = await service.findOne('profile-uuid-1');

      expect(result).toEqual(mockPlayerProfile);
    });

    it('should throw NotFoundException if profile not found', async () => {
      mockProfileRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('addGame', () => {
    const addGameDto: AddPlayerGameDto = {
      gameId: 'game-uuid-1',
      rank: 'Diamond',
      achievements: 'Top 100',
    };

    it('should add a game to player profile', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);
      mockGamesService.findOne.mockResolvedValue(mockGame);
      mockPlayerGameRepository.findOne.mockResolvedValue(null);
      mockPlayerGameRepository.create.mockReturnValue(mockPlayerGame);
      mockPlayerGameRepository.save.mockResolvedValue(mockPlayerGame);

      const result = await service.addGame('user-uuid-1', addGameDto);

      expect(result).toEqual(mockPlayerGame);
    });

    it('should throw ConflictException if game already added', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);
      mockGamesService.findOne.mockResolvedValue(mockGame);
      mockPlayerGameRepository.findOne.mockResolvedValue(mockPlayerGame);

      await expect(service.addGame('user-uuid-1', addGameDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('removeGame', () => {
    it('should remove a game from player profile', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);
      mockPlayerGameRepository.findOne.mockResolvedValue(mockPlayerGame);
      mockPlayerGameRepository.remove.mockResolvedValue(mockPlayerGame);

      await service.removeGame('user-uuid-1', 'game-uuid-1');

      expect(mockPlayerGameRepository.remove).toHaveBeenCalled();
    });

    it('should throw NotFoundException if game not in profile', async () => {
      mockProfileRepository.findOne.mockResolvedValue(mockPlayerProfile);
      mockPlayerGameRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeGame('user-uuid-1', 'game-uuid-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
