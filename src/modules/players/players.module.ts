import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayerProfile } from './entities/player-profile.entity';
import { PlayerGame } from './entities/player-game.entity';
import { PlayersService } from './players.service';
import { PlayersController } from './players.controller';
import { GamesModule } from '../games/games.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PlayerProfile, PlayerGame]),
    GamesModule,
  ],
  controllers: [PlayersController],
  providers: [PlayersService],
  exports: [PlayersService],
})
export class PlayersModule {}
