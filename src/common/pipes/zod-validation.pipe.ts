import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { ZodType } from 'zod';
import { fromZodError } from 'zod-validation-error';

const SCHEMA_MAP = new Map<Function, ZodType>();

export function RegisterZodSchema(schema: ZodType) {
  return function (target: Function) {
    SCHEMA_MAP.set(target, schema);
  };
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') {
      return value;
    }

    const metatype = metadata.metatype;

    if (!metatype || typeof metatype !== 'function') {
      return value;
    }

    const schema = SCHEMA_MAP.get(metatype);

    if (schema) {
      const result = schema.safeParse(value);
      if (!result.success) {
        const zodError = fromZodError(result.error);
        throw new BadRequestException(zodError.message);
      }
      return result.data;
    }

    return value;
  }
}