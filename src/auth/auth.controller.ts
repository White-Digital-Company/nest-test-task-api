import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, AuthResponseDto, RegisterResponseDto } from './dto';
import { ApiTags } from '@nestjs/swagger';

/**
 * Controller handling authentication operations like registration and login.
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * Register a new user account.
   * @param {RegisterDto} dto - Registration data
   * @returns {Promise<RegisterResponseDto>} Response object
   */
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<RegisterResponseDto> {
    return this.auth.register(dto);
  }
  
  /**
   * Authenticate user and generate JWT token.
   * @param {LoginDto} dto - Login credentials
   * @returns {Promise<AuthResponseDto>} Response object
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto ): Promise<AuthResponseDto> {
    return this.auth.login(dto);
  }
}
