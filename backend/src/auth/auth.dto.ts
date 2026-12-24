import { IsEmail, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';
import { NormalizeEmail, Trim } from '../common/dto-helpers';

export class RegisterDto {
  @Trim()
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  fullName: string;

  @NormalizeEmail()
  @IsEmail()
  email: string;

  @IsString()
  @Length(8, 72)
  @Matches(/[A-Za-z]/, { message: 'password must contain at least one letter' })
  @Matches(/\d/, { message: 'password must contain at least one digit' })
  password: string;
}

export class LoginDto {
  @NormalizeEmail()
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}
