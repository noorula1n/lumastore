import { Request } from 'express';
import { Role } from './enums';

export interface AuthUser {
  id: number;
  role: Role;
  email: string;
}

export interface AppRequest extends Request {
  requestId: string;
  user?: AuthUser;
}
