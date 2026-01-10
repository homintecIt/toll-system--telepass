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
        id: apiData.user.id,
        username: apiData.user.fullName,
        email: apiData.user.email, // Assuming username is email for now
        firstName: apiData.user.fullName, // API doesn't provide these, set defaults
        lastName:apiData.user.fullName,
        role: apiData.user.role,
        pseudo: apiData.user.pseudo,
        active: apiData.user.active,
        emailVerifiedAt:  apiData.user.emailVerifiedAt,
        firstLogin: apiData.user.firstLogin,
        createdAt: apiData.user.createdAt,
        updatedAt: apiData.user.updatedAt,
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
    

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      console.log("okooko",error)
      throw new Error("Erreur de connexion");
    }
  },

   async startSessionCaissier(sessionId: string): Promise<any> {
    const tokens = localStorage.getItem("authToken");
    try {
      const response = await fetch(`${API_URL}/api/sessions/${sessionId}/restart`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens}`,
        },
      });
      return await response.json();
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

  },
    async changePassword(username: string,oldPassword:string,newPassword:string):Promise<any>{

    try {
      const response = await fetch(`${API_URL}/auth/change/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username,oldPassword, newPassword }),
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
