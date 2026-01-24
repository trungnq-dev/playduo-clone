import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlayerProfile } from './entities/player-profile.entity';
import { PlayerGame } from './entities/player-game.entity';
import { GamesService } from '../games/games.service';
import {
  CreatePlayerProfileDto,
  UpdatePlayerProfileDto,
  AddPlayerGameDto,
  PlayerQueryDto,
} from './dto';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class PlayersService {
  constructor(
    @InjectRepository(PlayerProfile)
    private readonly playerProfileRepository: Repository<PlayerProfile>,
    @InjectRepository(PlayerGame)
    private readonly playerGameRepository: Repository<PlayerGame>,
    private readonly gamesService: GamesService,
  ) {}

  /**
   * Create a player profile (requires PLAYER role)
   */
  async createProfile(
    userId: string,
    dto: CreatePlayerProfileDto,
  ): Promise<PlayerProfile> {
    // Check if profile already exists
    const existingProfile = await this.playerProfileRepository.findOne({
      where: { userId },
    });

    if (existingProfile) {
      throw new ConflictException('Player profile already exists for this user');
    }

    const profile = this.playerProfileRepository.create({
      userId,
      ...dto,
    });

    return this.playerProfileRepository.save(profile);
  }

  /**
   * Update own player profile
   */
  async updateProfile(
    userId: string,
    dto: UpdatePlayerProfileDto,
  ): Promise<PlayerProfile> {
    const profile = await this.findProfileByUserId(userId);
    Object.assign(profile, dto);
    return this.playerProfileRepository.save(profile);
  }

  /**
   * Delete own player profile
   */
  async deleteProfile(userId: string): Promise<void> {
    const profile = await this.findProfileByUserId(userId);
    await this.playerProfileRepository.remove(profile);
  }

  /**
   * Get player profile by user ID
   */
  async findProfileByUserId(userId: string): Promise<PlayerProfile> {
    const profile = await this.playerProfileRepository.findOne({
      where: { userId },
      relations: ['user', 'playerGames', 'playerGames.game'],
    });

    if (!profile) {
      throw new NotFoundException('Player profile not found');
    }

    return profile;
  }

  /**
   * Get player profile by ID
   */
  async findOne(id: string): Promise<PlayerProfile> {
    const profile = await this.playerProfileRepository.findOne({
      where: { id },
      relations: ['user', 'playerGames', 'playerGames.game'],
    });

    if (!profile) {
      throw new NotFoundException(`Player with ID "${id}" not found`);
    }

    return profile;
  }

  /**
   * Find all players with filters and pagination
   */
  async findAll(query: PlayerQueryDto): Promise<PaginatedResult<PlayerProfile>> {
    const { gameId, minRating, maxRating, isAvailable, page = 1, limit = 10 } = query;

    const qb = this.playerProfileRepository
      .createQueryBuilder('player')
      .leftJoinAndSelect('player.user', 'user')
      .leftJoinAndSelect('player.playerGames', 'playerGames')
      .leftJoinAndSelect('playerGames.game', 'game');

    // Filter by game
    if (gameId) {
      qb.andWhere('playerGames.gameId = :gameId', { gameId });
    }

    // Filter by rating
    if (minRating !== undefined) {
      qb.andWhere('player.rating >= :minRating', { minRating });
    }

    if (maxRating !== undefined) {
      qb.andWhere('player.rating <= :maxRating', { maxRating });
    }

    // Filter by availability
    if (isAvailable !== undefined) {
      qb.andWhere('player.isAvailable = :isAvailable', { isAvailable });
    }

    // Only show active users
    qb.andWhere('user.isActive = :isActive', { isActive: true });

    // Order by rating desc, then by total orders
    qb.orderBy('player.rating', 'DESC').addOrderBy('player.totalOrders', 'DESC');

    // Pagination
    const skip = (page - 1) * limit;
    qb.skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Add a game to player profile
   */
  async addGame(userId: string, dto: AddPlayerGameDto): Promise<PlayerGame> {
    const profile = await this.findProfileByUserId(userId);

    // Verify game exists
    await this.gamesService.findOne(dto.gameId);

    // Check if already added
    const existing = await this.playerGameRepository.findOne({
      where: { playerId: profile.id, gameId: dto.gameId },
    });

    if (existing) {
      throw new ConflictException('Game already added to profile');
    }

    const playerGame = this.playerGameRepository.create({
      playerId: profile.id,
      gameId: dto.gameId,
      rank: dto.rank,
      achievements: dto.achievements,
    });

    return this.playerGameRepository.save(playerGame);
  }

  /**
   * Update a player game entry
   */
  async updateGame(
    userId: string,
    gameId: string,
    dto: Partial<AddPlayerGameDto>,
  ): Promise<PlayerGame> {
    const profile = await this.findProfileByUserId(userId);

    const playerGame = await this.playerGameRepository.findOne({
      where: { playerId: profile.id, gameId },
    });

    if (!playerGame) {
      throw new NotFoundException('Game not found in player profile');
    }

    if (dto.rank !== undefined) playerGame.rank = dto.rank;
    if (dto.achievements !== undefined) playerGame.achievements = dto.achievements;

    return this.playerGameRepository.save(playerGame);
  }

  /**
   * Remove a game from player profile
   */
  async removeGame(userId: string, gameId: string): Promise<void> {
    const profile = await this.findProfileByUserId(userId);

    const playerGame = await this.playerGameRepository.findOne({
      where: { playerId: profile.id, gameId },
    });

    if (!playerGame) {
      throw new NotFoundException('Game not found in player profile');
    }

    await this.playerGameRepository.remove(playerGame);
  }
}
