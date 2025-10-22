import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import { NotesController } from './notes.controller'
import { NotesService } from './notes.service'
import { UsersService } from '../users/users.service'
import { ConfigService } from '@nestjs/config'
import { JwtModule, JwtService } from '@nestjs/jwt'
import { JwtAuthGuard } from '../common/jwt-auth.guard'
import { RolesGuard } from '../common/roles.guard'
import { JWT } from '../auth/jwt.strategy'
import { globalZodValidationPipe } from '../common/zod.validation.pipe'
import * as request from 'supertest'

describe('NotesController (e2e)', () => {
  let app: INestApplication
  let notesService: any
  let jwtService: JwtService

  beforeAll(async () => {
    notesService = {
      create: jest.fn().mockResolvedValue({
        id: 1,
        userId: 1,
        title: 'title',
        content: 'content',
        createdAt: new Date(),
      }),

      findAll: jest.fn().mockResolvedValue([
        {
          id: 1,
          userId: 1,
          title: 'Note 1',
          content: 'Content 1',
          createdAt: new Date(),
        },
      ]),

      getOne: jest.fn().mockResolvedValue({
        id: 1,
        userId: 1,
        title: 'title',
        content: 'content',
        createdAt: new Date(),
      }),

      update: jest.fn().mockResolvedValue({
        id: 1,
        userId: 1,
        title: 'Updated Note',
        content: 'Updated Content',
        createdAt: new Date(),
      }),

      delete: jest.fn().mockResolvedValue(undefined),
    }

    const usersService = {
      findOne: jest
        .fn()
        .mockResolvedValue({ id: 1, role: 'USER', isBlocked: false }),
    }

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

      controllers: [NotesController],

      providers: [
        { provide: NotesService, useValue: notesService },
        { provide: UsersService, useValue: usersService },
        { provide: ConfigService, useValue: configService },
        JwtAuthGuard,
        JWT,
        {
          provide: RolesGuard,
          useValue: {
            canActivate: jest.fn().mockReturnValue(true),
          },
        },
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

  describe('POST /notes', () => {
    const getToken = () => {
      return jwtService.sign({ sub: 1, role: 'USER' })
    }

    it('should create a note with valid DTO', () => {
      const validDto = { title: 'Valid Note', content: 'Valid content' }

      return request(app.getHttpServer())
        .post('/notes')
        .send(validDto)
        .set('Authorization', `Bearer ${getToken()}`)
        .expect(201)
        .expect(res => {
          expect(res.body).toEqual({
            id: 1,
            userId: 1,
            title: 'title',
            content: 'content',
            createdAt: expect.any(String),
          })
          expect(notesService.create).toHaveBeenCalledWith({
            ...validDto,
            userId: 1,
          })
        })
    })

    it('should return 401 if no JWT token is provided', () => {
      return request(app.getHttpServer())
        .post('/notes')
        .send({ title: 'Valid Note', content: 'Content' })
        .expect(401)
        .expect(res => {
          expect(res.body.message).toBe('Invalid or missing JWT')
        })
    })
  })

  describe('GET /notes', () => {
    const getToken = () => {
      return jwtService.sign({ sub: 1, role: 'USER' })
    }

    it('should get all notes with pagination', () => {
      return request(app.getHttpServer())
        .get('/notes?page=1&limit=10')
        .set('Authorization', `Bearer ${getToken()}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toEqual([
            {
              id: 1,
              userId: 1,
              title: 'Note 1',
              content: 'Content 1',
              createdAt: expect.any(String),
            },
          ])
          expect(notesService.findAll).toHaveBeenCalledWith(1, false, 1, 10)
        })
    })
  })

  describe('GET /notes/:id', () => {
    const getToken = () => {
      return jwtService.sign({ sub: 1, role: 'USER' })
    }

    it('should get a note by ID', () => {
      return request(app.getHttpServer())
        .get('/notes/1')
        .set('Authorization', `Bearer ${getToken()}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toEqual({
            id: 1,
            userId: 1,
            title: 'title',
            content: 'content',
            createdAt: expect.any(String),
          })
          expect(notesService.getOne).toHaveBeenCalledWith(1, 1, false)
        })
    })
  })

  describe('PUT /notes/:id', () => {
    const getToken = () => {
      return jwtService.sign({ sub: 1, role: 'USER' })
    }

    it('should update a note with valid DTO', () => {
      const updateDto = { title: 'Updated Note', content: 'Updated Content' }
      return request(app.getHttpServer())
        .put('/notes/1')
        .send(updateDto)
        .set('Authorization', `Bearer ${getToken()}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toEqual({
            id: 1,
            userId: 1,
            title: 'Updated Note',
            content: 'Updated Content',
            createdAt: expect.any(String),
          })
          expect(notesService.update).toHaveBeenCalledWith(
            1,
            updateDto,
            1,
            false,
          )
        })
    })
  })

  describe('DELETE /notes/:id', () => {
    const getToken = () => {
      return jwtService.sign({ sub: 1, role: 'USER' })
    }

    it('should delete a note', () => {
      return request(app.getHttpServer())
        .delete('/notes/1')
        .set('Authorization', `Bearer ${getToken()}`)
        .expect(200)
        .expect(res => {
          expect(notesService.delete).toHaveBeenCalledWith(1, 1, false)
        })
    })
  })
})
