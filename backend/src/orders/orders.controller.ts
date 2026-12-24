import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { AuthUser } from '../common/app-request';
import { CurrentUser } from '../common/current-user.decorator';
import { Role } from '../common/enums';
import { PositiveIntPipe } from '../common/pipes';
import { Roles } from '../common/roles.decorator';
import { CreateOrderDto, UpdateOrderStatusDto } from './orders.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Roles(Role.CUSTOMER)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.orders.create(user, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.orders.list(user);
  }

  @Get(':id')
  details(@Param('id', PositiveIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.orders.details(id, user);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Roles(Role.CUSTOMER)
  cancel(@Param('id', PositiveIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.orders.cancel(id, user);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  updateStatus(@Param('id', PositiveIntPipe) id: number, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, dto);
  }
}
