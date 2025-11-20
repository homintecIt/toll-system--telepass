// services/authService.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL;

import { LoginCredentials, LoginResponse } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL n'est pas défini");
    }

    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
      cache: "no-store",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Login failed");
    }

    const data: LoginResponse = await response.json();
    return data;
  },

};
