import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

interface JwtRequestUser {
    sub: string;
}

@Controller('cart')
@UseGuards(AuthGuard('jwt'))
export class CartController {
    constructor(private readonly cartService: CartService) { }

    @Get()
    getCart(@Req() req: Request & { user: JwtRequestUser }) {
        return this.cartService.getCart(req.user.sub);
    }

    @Post('items')
    addItem(
        @Req() req: Request & { user: JwtRequestUser },
        @Body() dto: AddCartItemDto,
    ) {
        return this.cartService.addItem(req.user.sub, dto);
    }

    @Patch('items/:productId')
    updateItem(
        @Req() req: Request & { user: JwtRequestUser },
        @Param('productId') productId: string,
        @Body() dto: UpdateCartItemDto,
    ) {
        return this.cartService.updateItem(req.user.sub, productId, dto);
    }

    @Delete('items/:productId')
    removeItem(
        @Req() req: Request & { user: JwtRequestUser },
        @Param('productId') productId: string,
    ) {
        return this.cartService.removeItem(req.user.sub, productId);
    }
}
