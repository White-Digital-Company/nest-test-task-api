import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'BlockUserResponse' })
export class BlockUserResponseDto {
  @ApiProperty({
    example: true,
    description: 'Indicates if the user was successfully blocked',
  })
  success: boolean;
}
