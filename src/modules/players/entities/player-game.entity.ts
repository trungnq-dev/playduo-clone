import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { PlayerProfile } from './player-profile.entity';
import { Game } from '../../games/entities/game.entity';

@Entity('player_games')
@Unique(['playerId', 'gameId'])
export class PlayerGame {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @Column({ name: 'player_id' })
  playerId: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @Column({ name: 'game_id' })
  gameId: string;

  @ApiProperty({ type: () => PlayerProfile })
  @ManyToOne(() => PlayerProfile, (player) => player.playerGames, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'player_id' })
  player: PlayerProfile;

  @ApiProperty({ type: () => Game })
  @ManyToOne(() => Game, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @ApiProperty({ example: 'Diamond', nullable: true })
  @Column({ length: 100, nullable: true })
  rank: string;

  @ApiProperty({ example: 'Top 1 Challenger Season 2025', nullable: true })
  @Column({ type: 'text', nullable: true })
  achievements: string;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
