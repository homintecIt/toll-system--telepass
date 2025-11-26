import { any } from 'zod';
import { data } from './../../node_modules/convex/src/cli/data';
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
        role: apiData.role,
        pseudo: "",
        active: true,
        emailVerifiedAt:  apiData.emailVerifiedAt,
        firstLogin: apiData.firstLogin,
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

  async logoutCaissier(sessionId: string): Promise<any> {
    const tokens = localStorage.getItem("authToken");

    try {
      const response = await fetch(`${API_URL}/api/sessions/${sessionId}/end`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens}`,
        },
      });
      console.log("okooko",response)


      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData = await response.json();

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      console.log("okooko",error)
      throw new Error("Erreur de connexion");
    }
  },
  async validateToken(token: string): Promise<boolean> {
    await delay(300);
    return token.startsWith("mock_token_");
  },

  async resetPassword(email:string,newPassword:string):Promise<any>{

    try {
      const response = await fetch(`${API_URL}/auth/password/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      })
        const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la réinitialisation")
      }

      return data;

     } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }

  }
};


  

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
