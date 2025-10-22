import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'
import { ZodValidationPipe } from 'nestjs-zod'
import { ZodError, z } from 'zod'

@Injectable()
export class globalZodValidationPipe
  extends ZodValidationPipe
  implements PipeTransform
{
  transform(value: unknown, metadata: any) {
    try {
      return super.transform(value, metadata)
    } catch (error) {
      if (error instanceof ZodError) {
        const treeified = z.treeifyError(error)
        const fieldErrors: Record<string, string[]> = {}

        for (const [key, messages] of Object.entries(treeified)) {
          fieldErrors[key] = Array.isArray(messages) ? messages : [messages]
        }

        throw new BadRequestException({
          message: 'Validation failed',
          errors: fieldErrors,
        })
      }
      throw error
    }
  }
}
