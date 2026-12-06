import { type CanActivate, type ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Env } from '../config/env';
import { IS_PUBLIC } from './public.decorator';
import { DEFAULT_DEV_EMAIL, DEV_USER_HEADER, isEmail, type RequestUser } from './request-user';

/**
 * Every route needs a caller unless marked @Public(). Unlike the Java service (anyRequest().permitAll()),
 * there is no unauthenticated access to data.
 *
 * Modes:
 *  - dev:  identity comes from the X-Dev-User-Email header, else DEV_USER_EMAIL, else the default dev user.
 *          Refused at startup when NODE_ENV=production, unless ALLOW_DEV_AUTH_IN_PRODUCTION=true (demo only).
 *  - aava: the AAVA token decryption the Java service uses. Not ported yet; startup refuses it.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly devFallback: string;

  constructor(
    private readonly reflector: Reflector,
    config: ConfigService<Env, true>
  ) {
    this.devFallback = config.get('DEV_USER_EMAIL', { infer: true }) ?? DEFAULT_DEV_EMAIL;
    const log = new Logger('Auth');
    if (config.get('NODE_ENV', { infer: true }) === 'production') {
      log.warn(
        'INSECURE DEMO MODE: AUTH_MODE=dev is running in production (ALLOW_DEV_AUTH_IN_PRODUCTION=true). ' +
          'Anyone can act as any user with the X-Dev-User-Email header. Use with sample data only.'
      );
    } else {
      log.warn('AUTH_MODE=dev: callers say who they are with the X-Dev-User-Email header. Local development only.');
    }
  }

  canActivate(ctx: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request & { user?: RequestUser }>();
    const header = req.header(DEV_USER_HEADER)?.trim();
    const email = (header || this.devFallback).toLowerCase();
    if (!isEmail(email)) throw new UnauthorizedException(`${DEV_USER_HEADER} must be an email address`);
    const authorization = req.header('authorization')?.trim();
    req.user = { email, ...(authorization ? { authorization } : {}) };
    return true;
  }
}
