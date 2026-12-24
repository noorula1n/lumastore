import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { NormalizeEmail, ToStrictInt, Trim } from '../common/dto-helpers';
import { OrderStatus, PaymentMethod } from '../common/enums';

export class OrderItemDto {
  @ToStrictInt() @IsInt() @Min(1)
  productId: number;

  @ToStrictInt() @IsInt() @Min(1) @Max(99)
  quantity: number;
}

// Note: the client never sends prices or totals. They are calculated from the database.
export class CreateOrderDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(80)
  firstName: string;

  @Trim() @IsString() @MinLength(1) @MaxLength(80)
  lastName: string;

  @NormalizeEmail() @IsEmail()
  email: string;

  @Trim()
  @Matches(/^\+?[\d\s-]{7,20}$/, { message: 'phone must be a valid phone number' })
  phone: string;

  @Trim() @IsString() @MinLength(3) @MaxLength(255)
  address: string;

  @Trim() @IsString() @MinLength(2) @MaxLength(80)
  city: string;

  @Trim() @IsString() @MinLength(3) @MaxLength(20)
  postalCode: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
