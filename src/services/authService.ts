import { LoginCredentials, LoginResponse, ApiLoginResponse } from "@/types";

  const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

export const authService = {
  

  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: ApiLoginResponse = await response.json();

      // Transform API response to match our LoginResponse interface
      const user = {
        id: apiData.userId,
        username: apiData.username,
        email: apiData.username, // Assuming username is email for now
        firstName: "", // API doesn't provide these, set defaults
        lastName: "",
        role: apiData.role.toLowerCase() as "admin" | "supervisor" | "cashier",
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return {
        user,
        token: apiData.accessToken,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async validateToken(token: string): Promise<boolean> {
    await delay(300);
    return token.startsWith("mock_token_");
  },
};

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
