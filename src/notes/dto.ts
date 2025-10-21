import { IsString, MinLength, IsOptional, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import * as zod from 'zod';

export const CreateNoteSchema = zod.object({
  userId: zod.number().int(),
  title: zod.string().min(1),
  content: zod.string().min(1),
});

export const UpdateNoteSchema = zod.object({
  title: zod.string().min(1).optional(),
  content: zod.string().min(1).optional(),
});

export class CreateNoteDto {
  @ApiProperty()
  @IsInt()
  userId: number;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  content: string;
}

export class UpdateNoteDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}