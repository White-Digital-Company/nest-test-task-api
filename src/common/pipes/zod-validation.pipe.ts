import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

import { ZodType } from 'zod';
import { fromZodError } from 'zod-validation-error';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodType) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const zodError = fromZodError(result.error);
      throw new BadRequestException(zodError.message);
    }
    return result.data;
  }
}