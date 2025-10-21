import { ApiSchema, PickType } from '@nestjs/swagger';
import { UserDto } from './user.dto';

@ApiSchema({ name: 'SignUpUser' })
export class SignUpUserDto extends PickType(UserDto, [
  'name',
  'age',
  'email',
  'password',
]) {}
