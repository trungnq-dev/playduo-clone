import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateGameDto } from './create-game.dto';

export class UpdateGameDto extends PartialType(CreateGameDto) {
  @ApiPropertyOptional({
    example: true,
    description: 'Whether the game is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
