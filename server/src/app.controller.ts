import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getStatus() {
    return {
      status: 'running',
      service: 'Ndemy API Server',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('api/health')
  getHealth() {
    return {
      status: 'ok',
      service: 'Ndemy API Server',
      timestamp: new Date().toISOString(),
    };
  }
}
