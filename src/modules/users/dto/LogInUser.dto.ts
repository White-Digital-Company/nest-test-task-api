import { PickType, ApiSchema } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiSchema({ name: 'LogInUser' })
export class LogInUserDto extends PickType(UserDto, ['email', 'password']) {}
