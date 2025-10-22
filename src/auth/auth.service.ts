import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common'
import { UsersService } from '../users/users.service'
import { JwtService } from '@nestjs/jwt'
import * as bcryptjs from 'bcryptjs'
import { RegisterDto, LoginDto } from './dto'
import { User } from '../db/schema'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ access_token: string }> {
    try {
      const existingUser = await this.usersService.findByEmail(dto.email)
      if (existingUser) {
        throw new ConflictException('User with this email already exists')
      }

      const hashedPassword = await bcryptjs.hash(dto.password, 10)
      const user: User = await this.usersService.create({
        ...dto,
        password: hashedPassword,
        role: 'USER',
        isBlocked: false,
      })

      const payload = { sub: user.id, role: user.role }
      return { access_token: this.jwtService.sign(payload) }
    } catch (error) {
      throw error
    }
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    try {
      const user = await this.usersService.findByEmail(dto.email)
      if (!user) {
        throw new UnauthorizedException('Invalid email or password')
      }

      if (user.isBlocked) {
        throw new UnauthorizedException('User account is blocked')
      }

      const isPasswordValid = await bcryptjs.compare(
        dto.password,
        user.password,
      )
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid email or password')
      }

      const payload = { sub: user.id, role: user.role }
      return { access_token: this.jwtService.sign(payload) }
    } catch (error) {
      throw error
    }
  }
}
