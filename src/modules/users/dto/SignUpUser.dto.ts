import { ApiTags, PickType } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('SignUpUser')
export class SignUpUserDto extends PickType(UserDto, [
  'name',
  'email',
  'age',
  'password',
]) {}
