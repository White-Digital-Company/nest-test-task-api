import { ApiTags } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('SelectUser')
export class SelectUserDto extends UserDto {}
