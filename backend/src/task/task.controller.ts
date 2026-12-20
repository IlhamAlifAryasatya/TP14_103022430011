import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard, IsiToken } from '../auth/auth.guard.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TaskService } from './task.service.js';

type RequestLogin = Request & { user: IsiToken };

// Semua endpoint task privat, hanya bisa diakses dengan token JWT
@Controller('task')
@UseGuards(AuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  create(@Req() request: RequestLogin, @Body() dto: CreateTaskDto) {
    return this.taskService.create(request.user.sub, dto);
  }

  @Get()
  findAll(@Req() request: RequestLogin) {
    return this.taskService.findAll(request.user.sub);
  }

  @Get(':id')
  findOne(@Req() request: RequestLogin, @Param('id', ParseIntPipe) id: number) {
    return this.taskService.findOne(request.user.sub, id);
  }

  @Patch(':id')
  update(
    @Req() request: RequestLogin,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.taskService.update(request.user.sub, id, dto);
  }

  @Delete(':id')
  remove(@Req() request: RequestLogin, @Param('id', ParseIntPipe) id: number) {
    return this.taskService.remove(request.user.sub, id);
  }
}
