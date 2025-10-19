import { ApiSchema } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiSchema({ name: 'GetUser' })
export class GetUserDto extends UserDto {}
