import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return `https://github.com/White-Digital-Company/nest-test-task-api`;
  }
}
