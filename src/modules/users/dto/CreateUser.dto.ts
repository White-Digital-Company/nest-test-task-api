import { ApiProperty, ApiTags, OmitType, PickType } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('CreateUser')
export class CreateUserDto extends PickType(UserDto, [
  'name',
  'email',
  'age',
]) {}
