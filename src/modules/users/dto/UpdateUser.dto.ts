import { OmitType, PartialType, ApiSchema } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiSchema({ name: 'UpdateUser' })
export class UpdateUserDto extends PartialType(
  OmitType(UserDto, ['id', 'createdAt', 'role']),
) {}
