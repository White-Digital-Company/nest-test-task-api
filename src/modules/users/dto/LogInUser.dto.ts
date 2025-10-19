import { ApiTags, PickType } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('LogInUser')
export class LogInUserDto extends PickType(UserDto, ['email', 'password']) {}
