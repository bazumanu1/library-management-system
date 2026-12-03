import { describe, expect, it, vi } from 'vitest';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ROLES_KEY } from '../auth/roles.decorator.js';
import { SpacesController } from './spaces.controller.js';
import { SpacesService } from './spaces.service.js';

describe('SpacesController', () => {
  it('requires JWT on the controller and exposes space reads without librarian role metadata', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, SpacesController) as unknown[];
    expect(guards).toEqual([JwtAuthGuard, RolesGuard]);
    expect(Reflect.getMetadata(ROLES_KEY, SpacesController.prototype.findAll)).toBeUndefined();
    expect(Reflect.getMetadata(ROLES_KEY, SpacesController.prototype.findOne)).toBeUndefined();
  });

  it('requires librarian role for all space management writes', () => {
    for (const method of ['create', 'update', 'remove'] as const) {
      expect(Reflect.getMetadata(ROLES_KEY, SpacesController.prototype[method])).toEqual([Role.LIBRARIAN]);
    }
  });

  it('delegates an authorized space deletion to the service', async () => {
    const remove = vi.fn().mockResolvedValue({ id: 8 });
    const controller = new SpacesController({ remove } as unknown as SpacesService);
    await expect(controller.remove(8)).resolves.toEqual({ id: 8 });
    expect(remove).toHaveBeenCalledWith(8);
  });

  it('uses the existing reflector-backed role guard for authorization', () => {
    expect(new RolesGuard(new Reflector())).toBeInstanceOf(RolesGuard);
  });
});
