import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiCreatedResponse, ApiBadRequestResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { SignUpDto, SignInDto } from './dto';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register new user' })
  @ApiCreatedResponse({
    description: 'User successfully created',
    schema: {
      example: {
        access_token: 'jwt-token-here'
      }
    }
  })
  @ApiBadRequestResponse({ description: 'Bad Request' })
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @ApiOkResponse({ 
  description: 'Login successful',
  schema: {
    example: {
      access_token: 'jwt-token-here'
    }
  }
})
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  signIn(@Body() dto: SignInDto) {
    return this.authService.signIn(dto);
  }
}