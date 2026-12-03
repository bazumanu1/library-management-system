import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateSpaceDto } from './dto/create-space.dto.js';
import { UpdateSpaceDto } from './dto/update-space.dto.js';
import { SpacesService } from './spaces.service.js';

@Controller('spaces')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SpacesController {
  constructor(private readonly service: SpacesService) {}

  // Patrons need to discover bookable spaces; all reads still require JWT auth.
  @Get()
  findAll() { return this.service.findAll(); }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @Post()
  @Roles(Role.LIBRARIAN)
  create(@Body() dto: CreateSpaceDto) { return this.service.create(dto); }

  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSpaceDto) { return this.service.update(id, dto); }

  @Delete(':id')
  @Roles(Role.LIBRARIAN)
  remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
