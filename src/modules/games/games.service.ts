import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from './entities/game.entity';
import { CreateGameDto, UpdateGameDto } from './dto';

@Injectable()
export class GamesService {
  constructor(
    @InjectRepository(Game)
    private readonly gameRepository: Repository<Game>,
  ) {}

  /**
   * Create a new game (Admin only)
   */
  async create(createGameDto: CreateGameDto): Promise<Game> {
    const slug = createGameDto.slug || this.generateSlug(createGameDto.name);

    // Check if slug already exists
    const existingGame = await this.gameRepository.findOne({
      where: { slug },
    });

    if (existingGame) {
      throw new ConflictException(`Game with slug "${slug}" already exists`);
    }

    const game = this.gameRepository.create({
      ...createGameDto,
      slug,
    });

    return this.gameRepository.save(game);
  }

  /**
   * Find all active games (Public)
   */
  async findAll(includeInactive = false): Promise<Game[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.gameRepository.find({
      where,
      order: { name: 'ASC' },
    });
  }

  /**
   * Find one game by ID
   */
  async findOne(id: string): Promise<Game> {
    const game = await this.gameRepository.findOne({ where: { id } });

    if (!game) {
      throw new NotFoundException(`Game with ID "${id}" not found`);
    }

    return game;
  }

  /**
   * Find one game by slug
   */
  async findBySlug(slug: string): Promise<Game> {
    const game = await this.gameRepository.findOne({ where: { slug } });

    if (!game) {
      throw new NotFoundException(`Game with slug "${slug}" not found`);
    }

    return game;
  }

  /**
   * Update a game (Admin only)
   */
  async update(id: string, updateGameDto: UpdateGameDto): Promise<Game> {
    const game = await this.findOne(id);

    // If updating slug, check for conflicts
    if (updateGameDto.slug && updateGameDto.slug !== game.slug) {
      const existingGame = await this.gameRepository.findOne({
        where: { slug: updateGameDto.slug },
      });

      if (existingGame) {
        throw new ConflictException(
          `Game with slug "${updateGameDto.slug}" already exists`,
        );
      }
    }

    Object.assign(game, updateGameDto);
    return this.gameRepository.save(game);
  }

  /**
   * Delete a game (Admin only) - Soft delete by setting isActive to false
   */
  async remove(id: string): Promise<void> {
    const game = await this.findOne(id);
    game.isActive = false;
    await this.gameRepository.save(game);
  }

  /**
   * Hard delete a game (Admin only)
   */
  async hardRemove(id: string): Promise<void> {
    const game = await this.findOne(id);
    await this.gameRepository.remove(game);
  }

  /**
   * Generate a URL-friendly slug from name
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces/underscores with hyphens
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }
}
