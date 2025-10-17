import { ApiTags, OmitType, PartialType } from '@nestjs/swagger';
import { SelectUserDto } from './SelectUser.dto';

@ApiTags('UpdateUser')
export class UpdateUserDto extends PartialType(
  OmitType(SelectUserDto, ['id', 'createdAt', 'role']),
) {}
