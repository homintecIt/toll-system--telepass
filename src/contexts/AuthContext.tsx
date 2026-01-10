"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState, LoginCredentials, LoginResponse, UserRole } from '@/types';
import { authService } from '@/services/authService';
import { useRouter } from 'next/navigation';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<LoginResponse>;
  logout: () => void;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
  changePassword:(username: string,oldPassword:string,newPassword:string)=>Promise<void>;
  logoutCaissier: (sessionId: string) => Promise<void>;
  startSessionCaissier: (sessionId: string) => Promise<void>;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  checkPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check for stored auth data on mount
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');

    if (storedToken && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setAuthState({
          user,
          token: storedToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        setAuthState({ user: null, token: null, isAuthenticated: false, isLoading: false });
      }
    } else {
      setAuthState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  const login = async (credentials: LoginCredentials):Promise<LoginResponse> => {
    try {
      const response: LoginResponse = await authService.login(credentials);
      // Store auth data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('authUser', JSON.stringify(response.user));
      
      setAuthState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

    const resetPassword = async (email: string,newPassword:string):Promise<void> => {
    try {
      const response = await authService.resetPassword(email,newPassword);
      // Store auth data
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

    const changePassword = async (username: string,oldPassword:string,newPassword:string):Promise<void> => {
    try {
      const response = await authService.changePassword(username,oldPassword,newPassword);
      // Store auth data
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };




  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };


  const logoutCaissier = async (sessionId: string) => {
    try {
      await authService.logoutCaissier(sessionId);
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };


  const startSessionCaissier = async (sessionId: string) => {
    try {
      await authService.startSessionCaissier(sessionId);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };



  const hasRole = (roles: UserRole | UserRole[] ): boolean => {
    if (!authState.user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes('admin');
  };

  const checkPermission = (permission: string): boolean => {
    if (!authState.user) return false;
    
    // Define role-based permissions
    const permissions: Record<UserRole, string[]> = {
      admin: ['*'], // Admin has all permissions
      supervisor: [
        'view_dashboard',
        'view_reports',
        'view_vacations',
        'manage_vacations',
        'view_lanes',
        'view_cashiers',
        'view_transactions',
        'approve_settlements',
      ],
      cashier: [
        'process_transactions',
        'view_own_vacation',
        'view_own_reports',
      ],
    };

    const userPermissions = permissions['admin'] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout,logoutCaissier,resetPassword,changePassword, hasRole, checkPermission ,startSessionCaissier}}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
