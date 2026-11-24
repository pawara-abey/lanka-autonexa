export type UserRole =
  | 'ADMIN'
  | 'CUSTOMER'
  | 'SERVICE_TECHNICIAN'
  | 'FUEL_ATTENDANT'
  | 'ACCOUNTS_OFFICER'
  | 'CUSTOMER_RELATIONS_OFFICER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserProfile;
}

export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>;
}
