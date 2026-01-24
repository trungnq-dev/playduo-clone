import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  MaxLength,
} from 'class-validator';

export class CreatePlayerProfileDto {
  @ApiPropertyOptional({
    example: 'Professional gamer with 5+ years experience',
    description: 'Player bio/description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;

  @ApiProperty({
    example: 100000,
    description: 'Hourly rate in VND',
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  hourlyRate: number;
}
