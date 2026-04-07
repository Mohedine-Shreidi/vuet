import {
    Controller,
    Get,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { OrdersService } from './orders.service';

interface JwtRequestUser {
    sub: string;
}

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Get()
    list(@Req() req: Request & { user: JwtRequestUser }) {
        return this.ordersService.list(req.user.sub);
    }

    @Post('checkout')
    checkout(@Req() req: Request & { user: JwtRequestUser }) {
        return this.ordersService.checkout(req.user.sub);
    }

    @Get(':orderId')
    findOne(
        @Req() req: Request & { user: JwtRequestUser },
        @Param('orderId') orderId: string,
    ) {
        return this.ordersService.findOne(req.user.sub, orderId);
    }
}
