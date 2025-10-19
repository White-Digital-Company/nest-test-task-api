import { ApiTags, OmitType, PartialType } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('UpdateUser')
export class UpdateUserDto extends PartialType(
  OmitType(UserDto, ['id', 'createdAt', 'role']),
) {}
