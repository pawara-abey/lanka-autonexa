import { apiRequest, setAccessToken } from './apiClient';
import type { AuthResponse, LoginRequest, RegisterRequest, UserProfile } from '../types/auth';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAccessToken(res.token);
    return res;
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAccessToken(res.token);
    return res;
  },

  async me(): Promise<UserProfile> {
    return apiRequest<UserProfile>('/auth/me');
  },

  logout(): void {
    setAccessToken(null);
  },
};
