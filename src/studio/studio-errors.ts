import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';

export const notFound = (what: string, id: string) => new NotFoundException(`${what} not found: ${id}`);
export const forbidden = (message: string) => new ForbiddenException(message);
export const badRequest = (message: string) => new BadRequestException(message);

/**
 * Turns database constraint errors into answers people can act on. Anything else is rethrown (a 500, logged).
 * The constraint names come from db/studio.
 */
export function mapDbError(err: unknown): never {
  // Drizzle wraps the driver's error ("Failed query: …"); the Postgres code is on its cause.
  const e = ((err as { cause?: unknown })?.cause ?? err) as { code?: string; constraint?: string; detail?: string };
  const c = e.constraint ?? '';
  if (e.code === '23505') {
    if (c.startsWith('teams_tenant_name')) throw new ConflictException('A team with that name already exists.');
    if (c.startsWith('users_tenant_email')) throw new ConflictException('Someone with that email is already in the workspace.');
    if (c.endsWith('_pkey')) throw new ConflictException('That id is already in use.');
    throw new ConflictException('That already exists.');
  }
  if (e.code === '23514') throw new BadRequestException(`A value isn't allowed (${c || 'check failed'}).`);
  if (e.code === '23503') throw new BadRequestException('It refers to something that doesn’t exist.');
  if (e.code === '22P02') throw new BadRequestException('An id or value has the wrong format.');
  throw err;
}
