import { ApiTags } from '@nestjs/swagger';
import { UserDto } from './User.dto';

@ApiTags('GetUser')
export class GetUserDto extends UserDto {}
