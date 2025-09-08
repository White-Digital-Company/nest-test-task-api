import { createZodDto } from 'nestjs-zod'
import { IdParamNumberSchema } from '../../../common/validation/common.schema'

export class NoteIdParamDto extends createZodDto(IdParamNumberSchema) {}
