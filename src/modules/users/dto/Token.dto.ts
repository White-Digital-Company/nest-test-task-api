import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'Token' })
export class TokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  token: string;
}
