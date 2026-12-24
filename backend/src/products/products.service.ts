import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { escapeLike } from '../common/db-errors';
import { assertNotEmpty } from '../common/dto-helpers';
import { ProductEntity } from '../database/entities/product.entity';
import { CreateProductDto, ListProductsQueryDto, UpdateProductDto } from './products.dto';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>) {}

  list(query: ListProductsQueryDto) {
    const qb = this.products.createQueryBuilder('p').where('p.active = true').orderBy('p.id', 'ASC');
    if (query.category) qb.andWhere('LOWER(p.category) = LOWER(:category)', { category: query.category });
    if (query.search) qb.andWhere("p.name ILIKE :search ESCAPE '\\'", { search: `%${escapeLike(query.search)}%` });
    return qb.getMany();
  }

  async get(id: number) {
    const product = await this.products.findOneBy({ id, active: true });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  create(dto: CreateProductDto) {
    return this.products.save(
      this.products.create({
        name: dto.name,
        category: dto.category,
        price: dto.price,
        rating: dto.rating ?? 5,
        badge: dto.badge ?? null,
        badgeClass: dto.badgeClass ?? null,
        imageUrl: dto.imageUrl,
        active: dto.active ?? true,
      }),
    );
  }

  async update(id: number, dto: UpdateProductDto) {
    assertNotEmpty(dto);
    const existing = await this.products.findOneBy({ id });
    if (!existing) throw new NotFoundException('Product not found');
    await this.products.update(id, { ...dto });
    return this.products.findOneByOrFail({ id });
  }
}
