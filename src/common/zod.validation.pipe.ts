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
        const fieldErrors = Object.entries(treeified).reduce(
          (acc, [key, messages]) => {
            acc[key] = Array.isArray(messages) ? messages : [messages]
            return acc
          },
          {} as Record<string, string[]>,
        )
        throw new BadRequestException({
          message: 'Validation failed',
          errors: fieldErrors,
        })
      }
      throw error
    }
  }
}
