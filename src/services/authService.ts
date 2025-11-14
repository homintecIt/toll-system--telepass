import { LoginCredentials, LoginResponse } from '@/types';
import { mockUsers } from './mockData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    await delay(800);
    
    // Mock authentication logic
    const user = mockUsers.find(
      u => u.username === credentials.username && u.active
    );
    
    // Simple mock password check (in real app, this would be server-side)
    // For demo: password is same as username
    if (!user || credentials.password !== credentials.username) {
      throw new Error('Identifiants invalides');
    }
    
    // Generate mock token
    const token = `mock_token_${user.id}_${Date.now()}`;
    
    return {
      user,
      token,
    };
  },
  
  async validateToken(token: string): Promise<boolean> {
    await delay(300);
    return token.startsWith('mock_token_');
  },
};
