import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { ParseTaskDto } from './dto/parse-task.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-task')
  @HttpCode(HttpStatus.OK)
  parseTask(@Body() dto: ParseTaskDto) {
    return this.aiService.parseTask(dto.text);
  }
}
