import { ApiSchema } from '@nestjs/swagger';
import { UserDto } from './user.dto';

@ApiSchema({ name: 'GetUser' })
export class GetUserDto extends UserDto {}
