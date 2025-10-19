import { PickType, ApiSchema } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiSchema({ name: 'SignUpUser' })
export class SignUpUserDto extends PickType(UserDto, [
  'name',
  'email',
  'age',
  'password',
]) {}
