import type { Request } from 'express';

export interface AdminIdentity {
  id: string;
  fullName: string;
  email: string;
  role: string;
  permissions: string[];
}

export interface AuthenticatedContext {
  admin: AdminIdentity;
  session: {
    id: string;
    tokenHash: string;
  };
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthenticatedContext;
  requestId: string;
}
