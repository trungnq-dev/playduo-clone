import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/user.entity';
import { PlayerGame } from './player-game.entity';

@Entity('player_profiles')
export class PlayerProfile {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @Column({ name: 'user_id' })
  userId: string;

  @ApiProperty({ type: () => User })
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ example: 'Professional gamer with 5+ years experience', nullable: true })
  @Column({ type: 'text', nullable: true })
  bio: string;

  @ApiProperty({ example: 100000, description: 'Hourly rate in VND' })
  @Column({ name: 'hourly_rate', type: 'decimal', precision: 10, scale: 2 })
  hourlyRate: number;

  @ApiProperty({ example: 0 })
  @Column({ name: 'total_orders', default: 0 })
  totalOrders: number;

  @ApiProperty({ example: 4.5, description: 'Rating from 0 to 5' })
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @ApiProperty({ example: 0 })
  @Column({ name: 'total_reviews', default: 0 })
  totalReviews: number;

  @ApiProperty({ example: true })
  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty({ type: () => [PlayerGame] })
  @OneToMany(() => PlayerGame, (playerGame) => playerGame.player)
  playerGames: PlayerGame[];
}
