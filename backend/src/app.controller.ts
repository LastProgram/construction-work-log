import { Controller, Get } from '@nestjs/common';

type HealthResponse = {
  status: 'ok';
};

@Controller()
export class AppController {
  @Get('health')
  getHealth(): HealthResponse {
    return {
      status: 'ok'
    };
  }
}
