import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase() },
        });

        if (existing) {
            throw new ConflictException('Email is already registered.');
        }

        const passwordHash = await bcrypt.hash(dto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                fullName: dto.fullName,
                email: dto.email.toLowerCase(),
                passwordHash,
            },
        });

        return this.buildAuthResponse(user.id, user.email, user.fullName);
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase() },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        const isValid = await bcrypt.compare(dto.password, user.passwordHash);

        if (!isValid) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        return this.buildAuthResponse(user.id, user.email, user.fullName);
    }

    async getMe(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                createdAt: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid token user.');
        }

        return user;
    }

    private buildAuthResponse(userId: string, email: string, fullName: string) {
        const accessToken = this.jwtService.sign({ sub: userId, email });

        return {
            accessToken,
            user: {
                id: userId,
                email,
                fullName,
            },
        };
    }
}
