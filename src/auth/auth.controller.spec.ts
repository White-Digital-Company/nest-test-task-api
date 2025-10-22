import { Test, TestingModule } from '@nestjs/testing'
import {
  INestApplication,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { UsersService } from '../users/users.service'
import { ConfigService } from '@nestjs/config'
import { JwtModule, JwtService } from '@nestjs/jwt'
import { globalZodValidationPipe } from '../common/zod.validation.pipe'
import * as request from 'supertest'

describe('AuthController (e2e)', () => {
  let app: INestApplication
  let authService: any
  let jwtService: JwtService

  beforeAll(async () => {
    // Mock the AuthService
    authService = {
      register: jest.fn().mockImplementation(dto => {
        if (dto.email === 'existing@example.com') {
          return Promise.reject(new ConflictException('User already exists'))
        }
        return Promise.resolve({
          id: 1,
          email: dto.email,
          name: dto.name,
          role: 'USER',
          isBlocked: false,
        })
      }),
      login: jest.fn().mockImplementation(dto => {
        if (
          dto.email === 'testuser@example.com' &&
          dto.password === 'validpassword'
        ) {
          return Promise.resolve({ access_token: 'jwt-token' })
        }
        return Promise.reject(
          new UnauthorizedException('Invalid credentials or user blocked'),
        )
      }),
    }

    const usersService = {
      findOne: jest.fn().mockResolvedValue({
        id: 1,
        email: 'testuser@example.com',
        name: 'testuser',
        role: 'USER',
        isBlocked: false,
      }),
      findOneByEmail: jest.fn().mockImplementation(email => {
        if (email === 'testuser@example.com') {
          return Promise.resolve({
            id: 1,
            email,
            name: 'testuser',
            password: 'hashedpassword',
            role: 'USER',
            isBlocked: false,
          })
        }
        if (email === 'existing@example.com') {
          return Promise.resolve({
            id: 2,
            email,
            name: 'existing',
            password: 'hashedpassword',
            role: 'USER',
            isBlocked: false,
          })
        }
        return Promise.resolve(null)
      }),
    }

    // Mock the ConfigService
    const configService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'JWT_SECRET') {
          return 'secret'
        }
        return null
      }),
    }

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: UsersService, useValue: usersService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile()

    app = module.createNestApplication()
    app.useGlobalPipes(new globalZodValidationPipe())
    jwtService = module.get<JwtService>(JwtService)
    await app.init()
  })

  afterAll(async () => {
    if (app) {
      await app.close()
    }
  })

  describe('POST /auth/register', () => {
    it('should register a new user with valid DTO', () => {
      const validDto = {
        email: 'user@example.com',
        name: 'newuser',
        password: 'password123',
      }
      return request(app.getHttpServer())
        .post('/auth/register')
        .send(validDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toEqual({
            id: 1,
            email: 'user@example.com',
            name: 'newuser',
            role: 'USER',
            isBlocked: false,
          })
          expect(authService.register).toHaveBeenCalledWith(validDto)
        })
    })

    it('should reject invalid DTO', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'invalid', name: '', password: '' })
        .expect(400)
        .expect(res => {
          expect(res.body.message).toBe('Validation failed')

          const errorMap = Object.fromEntries(
            res.body.errors.map(err => [err.path[0], err.message]),
          )

          expect(errorMap).toHaveProperty('email')
          expect(errorMap).toHaveProperty('name')
          expect(errorMap).toHaveProperty('password')

          expect(errorMap.email).toContain('Invalid email address')
          expect(errorMap.name).toContain('min name length is 3')
          expect(errorMap.password).toContain('min password length is 6')
        })
    })

    it('should return 409 if user already exists', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'existing@example.com',
          name: 'existing',
          password: 'password123',
        })
        .expect(409)
        .expect(res => {
          expect(res.body.message).toBe('User already exists')
        })
    })
  })

  describe('POST /auth/login', () => {
    it('should log in a user with valid credentials', () => {
      const validDto = {
        email: 'testuser@example.com',
        password: 'validpassword',
      }
      return request(app.getHttpServer())
        .post('/auth/login')
        .send(validDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toEqual({ access_token: 'jwt-token' })
          expect(authService.login).toHaveBeenCalledWith(validDto)
        })
    })

    it('should reject invalid DTO', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'invalid', password: '' })
        .expect(400)
        .expect(res => {
          expect(res.body.message).toBe('Validation failed')

          const errorMap = Object.fromEntries(
            res.body.errors.map(err => [err.path[0], err.message]),
          )

          expect(errorMap).toHaveProperty('email')
          expect(errorMap).toHaveProperty('password')

          expect(errorMap.email).toContain('Invalid email address')
          expect(errorMap.password).toContain('min password length is 6')
        })
    })

    it('should return 401 for invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'testuser@example.com', password: 'wrongpassword' })
        .expect(401)
        .expect(res => {
          expect(res.body.message).toBe('Invalid credentials or user blocked')
        })
    })
  })
})
