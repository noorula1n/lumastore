import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, In } from 'typeorm';
import { AuthUser } from '../common/app-request';
import { OrderStatus, Role } from '../common/enums';
import { money } from '../common/transformers';
import { OrderItemEntity } from '../database/entities/order-item.entity';
import { OrderEntity } from '../database/entities/order.entity';
import { ProductEntity } from '../database/entities/product.entity';
import { CreateOrderDto, UpdateOrderStatusDto } from './orders.dto';

export const SHIPPING_FEE = 10;
const S = OrderStatus;

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [S.PENDING]: [S.PROCESSING, S.CANCELLED],
  [S.PROCESSING]: [S.SHIPPED, S.CANCELLED],
  [S.SHIPPED]: [S.DELIVERED],
  [S.DELIVERED]: [],
  [S.CANCELLED]: [],
};

@Injectable()
export class OrdersService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  // Place an order. Prices come from the products table, never from the client.
  create(user: AuthUser, dto: CreateOrderDto) {
    const quantities = new Map<number, number>();
    for (const item of dto.items) {
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    }
    if ([...quantities.values()].some((q) => q > 99)) {
      throw new ConflictException('Quantity per product cannot exceed 99');
    }

    return this.db.transaction(async (em) => {
      const products = await em.find(ProductEntity, {
        where: { id: In([...quantities.keys()]), active: true },
      });
      if (products.length !== quantities.size) {
        throw new NotFoundException('One or more products do not exist or are no longer available');
      }

      const subtotal = money(products.reduce((sum, p) => sum + p.price * quantities.get(p.id)!, 0));
      const order = await em.save(
        em.create(OrderEntity, {
          userId: user.id,
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          phone: dto.phone,
          address: dto.address,
          city: dto.city,
          postalCode: dto.postalCode,
          paymentMethod: dto.paymentMethod,
          status: OrderStatus.PENDING,
          subtotal,
          shipping: SHIPPING_FEE,
          total: money(subtotal + SHIPPING_FEE),
        }),
      );
      await em.save(
        OrderItemEntity,
        products.map((p) =>
          em.create(OrderItemEntity, {
            orderId: order.id,
            productId: p.id,
            productName: p.name,
            unitPrice: p.price,
            quantity: quantities.get(p.id)!,
          }),
        ),
      );
      return this.load(em, order.id);
    });
  }

  // customers see their own orders, admins see all
  async list(user: AuthUser) {
    const orders = await this.db.getRepository(OrderEntity).find({
      where: user.role === Role.ADMIN ? {} : { userId: user.id },
      relations: { items: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    return orders.map((o) => this.present(o));
  }

  async details(id: number, user: AuthUser) {
    const order = await this.db.getRepository(OrderEntity).findOne({
      where: { id },
      relations: { items: true },
    });
    // another customer's order looks the same as a missing one
    if (!order || (user.role !== Role.ADMIN && order.userId !== user.id)) {
      throw new NotFoundException('Order not found');
    }
    return this.present(order);
  }

  // customer can cancel their own PENDING order
  cancel(id: number, user: AuthUser) {
    return this.changeStatus(id, OrderStatus.CANCELLED, (order) => {
      if (order.userId !== user.id) throw new NotFoundException('Order not found');
      if (order.status !== OrderStatus.PENDING) {
        throw new ConflictException('Only PENDING orders can be cancelled by the customer');
      }
    });
  }

  // admin moves the order through its lifecycle
  updateStatus(id: number, dto: UpdateOrderStatusDto) {
    return this.changeStatus(id, dto.status);
  }

  private changeStatus(id: number, next: OrderStatus, check?: (order: OrderEntity) => void) {
    return this.db.transaction(async (em) => {
      // row lock: two people changing the same order cannot both succeed
      const order = await em.findOne(OrderEntity, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!order) throw new NotFoundException('Order not found');
      check?.(order);
      if (!ALLOWED_TRANSITIONS[order.status].includes(next)) {
        throw new ConflictException(`Cannot change order from ${order.status} to ${next}`);
      }
      await em.update(OrderEntity, id, { status: next });
      return this.load(em, id);
    });
  }

  private async load(em: EntityManager, id: number) {
    const order = await em.findOneOrFail(OrderEntity, { where: { id }, relations: { items: true } });
    return this.present(order);
  }

  private present(order: OrderEntity) {
    const items = [...(order.items ?? [])]
      .sort((a, b) => a.id - b.id)
      .map((i) => ({
        productId: i.productId,
        productName: i.productName,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        lineTotal: money(i.unitPrice * i.quantity),
      }));
    const { items: _items, user: _user, ...rest } = order;
    return { ...rest, items };
  }
}
