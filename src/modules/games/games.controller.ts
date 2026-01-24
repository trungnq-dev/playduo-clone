import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { GamesService } from './games.service';
import { CreateGameDto, UpdateGameDto } from './dto';
import { Game } from './entities/game.entity';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('games')
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  /**
   * Get all active games (Public)
   */
  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all active games' })
  @ApiResponse({
    status: 200,
    description: 'List of active games',
    type: [Game],
  })
  findAll(): Promise<Game[]> {
    return this.gamesService.findAll(false);
  }

  /**
   * Get a specific game by ID (Public)
   */
  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a game by ID' })
  @ApiResponse({
    status: 200,
    description: 'The game details',
    type: Game,
  })
  @ApiResponse({ status: 404, description: 'Game not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Game> {
    return this.gamesService.findOne(id);
  }
}

/**
 * Admin controller for game management
 */
@ApiTags('admin/games')
@ApiBearerAuth('JWT-auth')
@Controller('admin/games')
@Roles(UserRole.ADMIN)
export class AdminGamesController {
  constructor(private readonly gamesService: GamesService) {}

  /**
   * Get all games including inactive (Admin)
   */
  @Get()
  @ApiOperation({ summary: 'Get all games (including inactive)' })
  @ApiQuery({
    name: 'includeInactive',
    required: false,
    type: Boolean,
    description: 'Include inactive games',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all games',
    type: [Game],
  })
  findAll(@Query('includeInactive') includeInactive?: boolean): Promise<Game[]> {
    return this.gamesService.findAll(includeInactive ?? true);
  }

  /**
   * Create a new game (Admin)
   */
  @Post()
  @ApiOperation({ summary: 'Create a new game' })
  @ApiResponse({
    status: 201,
    description: 'Game created successfully',
    type: Game,
  })
  @ApiResponse({ status: 409, description: 'Game with this slug already exists' })
  create(@Body() createGameDto: CreateGameDto): Promise<Game> {
    return this.gamesService.create(createGameDto);
  }

  /**
   * Update a game (Admin)
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Update a game' })
  @ApiResponse({
    status: 200,
    description: 'Game updated successfully',
    type: Game,
  })
  @ApiResponse({ status: 404, description: 'Game not found' })
  @ApiResponse({ status: 409, description: 'Game with this slug already exists' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateGameDto: UpdateGameDto,
  ): Promise<Game> {
    return this.gamesService.update(id, updateGameDto);
  }

  /**
   * Soft delete a game (Admin)
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a game (soft delete - sets inactive)' })
  @ApiResponse({ status: 200, description: 'Game deleted successfully' })
  @ApiResponse({ status: 404, description: 'Game not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.gamesService.remove(id);
  }
}
