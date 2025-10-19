import { ApiProperty, ApiTags } from '@nestjs/swagger';

@ApiTags('Token')
export class TokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  token: string;
}
