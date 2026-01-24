import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PlayersService, PaginatedResult } from './players.service';
import { PlayerProfile } from './entities/player-profile.entity';
import { PlayerGame } from './entities/player-game.entity';
import {
  CreatePlayerProfileDto,
  UpdatePlayerProfileDto,
  AddPlayerGameDto,
  PlayerQueryDto,
} from './dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { User } from '../users/user.entity';

@ApiTags('players')
@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  /**
   * Get all players with filters (Public)
   */
  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all players with filters' })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of players',
  })
  findAll(@Query() query: PlayerQueryDto): Promise<PaginatedResult<PlayerProfile>> {
    return this.playersService.findAll(query);
  }

  /**
   * Get player by ID (Public)
   */
  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get player by ID' })
  @ApiResponse({
    status: 200,
    description: 'Player profile details',
    type: PlayerProfile,
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<PlayerProfile> {
    return this.playersService.findOne(id);
  }

  /**
   * Get my player profile (Player only)
   */
  @Get('me/profile')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get my player profile' })
  @ApiResponse({
    status: 200,
    description: 'Current user player profile',
    type: PlayerProfile,
  })
  @ApiResponse({ status: 404, description: 'Player profile not found' })
  getMyProfile(@CurrentUser() user: User): Promise<PlayerProfile> {
    return this.playersService.findProfileByUserId(user.id);
  }

  /**
   * Create player profile (Player only)
   */
  @Post('profile')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create player profile' })
  @ApiResponse({
    status: 201,
    description: 'Player profile created',
    type: PlayerProfile,
  })
  @ApiResponse({ status: 409, description: 'Profile already exists' })
  createProfile(
    @CurrentUser() user: User,
    @Body() dto: CreatePlayerProfileDto,
  ): Promise<PlayerProfile> {
    return this.playersService.createProfile(user.id, dto);
  }

  /**
   * Update player profile (Player only)
   */
  @Patch('profile')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update player profile' })
  @ApiResponse({
    status: 200,
    description: 'Player profile updated',
    type: PlayerProfile,
  })
  @ApiResponse({ status: 404, description: 'Player profile not found' })
  updateProfile(
    @CurrentUser() user: User,
    @Body() dto: UpdatePlayerProfileDto,
  ): Promise<PlayerProfile> {
    return this.playersService.updateProfile(user.id, dto);
  }

  /**
   * Delete player profile (Player only)
   */
  @Delete('profile')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete player profile' })
  @ApiResponse({ status: 200, description: 'Player profile deleted' })
  @ApiResponse({ status: 404, description: 'Player profile not found' })
  deleteProfile(@CurrentUser() user: User): Promise<void> {
    return this.playersService.deleteProfile(user.id);
  }

  /**
   * Add a game to player profile (Player only)
   */
  @Post('games')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Add a game to player profile' })
  @ApiResponse({
    status: 201,
    description: 'Game added to profile',
    type: PlayerGame,
  })
  @ApiResponse({ status: 404, description: 'Game or profile not found' })
  @ApiResponse({ status: 409, description: 'Game already added' })
  addGame(
    @CurrentUser() user: User,
    @Body() dto: AddPlayerGameDto,
  ): Promise<PlayerGame> {
    return this.playersService.addGame(user.id, dto);
  }

  /**
   * Remove a game from player profile (Player only)
   */
  @Delete('games/:gameId')
  @Roles(UserRole.PLAYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Remove a game from player profile' })
  @ApiResponse({ status: 200, description: 'Game removed from profile' })
  @ApiResponse({ status: 404, description: 'Game not found in profile' })
  removeGame(
    @CurrentUser() user: User,
    @Param('gameId', ParseUUIDPipe) gameId: string,
  ): Promise<void> {
    return this.playersService.removeGame(user.id, gameId);
  }
}
