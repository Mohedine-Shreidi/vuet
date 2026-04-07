import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

interface JwtRequestUser {
    email?: string;
}

@Injectable()
export class AdminGuard implements CanActivate {
    constructor(private readonly configService: ConfigService) { }

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<Request & { user?: JwtRequestUser }>();
        const email = request.user?.email?.toLowerCase();

        if (!email) {
            throw new ForbiddenException('Admin access required.');
        }

        const configured = this.configService.get<string>('ADMIN_EMAILS') ?? '';
        const admins = new Set(
            configured
                .split(',')
                .map((value) => value.trim().toLowerCase())
                .filter(Boolean),
        );

        if (admins.size === 0) {
            throw new ForbiddenException('Admin access is not configured.');
        }

        if (!admins.has(email)) {
            throw new ForbiddenException('Admin access required.');
        }

        return true;
    }
}
