import {
  Lane,
  VehicleCategory,
  Cashier,
  User,
  Vacation,
  VacationType,
  Transaction,
  TransactionPage,
  LaneStatus,
  DashboardStats,
  ReportFilters,
  CashierReport,
  Settlement,
  SettlementDetail,
  CashCount,
  CashierDeclaration,
  MenuItem,
  RolePermissions,
  Role,
  ApiLoginResponse,
  Site,
  VacationSessionResponseLogDTO,
  ReponseSaveSettlement,
  Hardware,
  SessionReport,
} from "@/types";
import {
  mockVehicleCategories,
  mockCashiers,
  mockUsers,
  mockVacations,
  mockVacationTypes,
  mockTransactions,
  generateMockTransactions,
  mockSettlements,
  mockCashCounts,
  mockCashierDeclarations,
} from "./mockData";
import { da } from "date-fns/locale";

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory storage for mock data
let lanes: any[] = [];
let sites: any[] = [];

let categories = [...mockVehicleCategories];
let cashiers = [...mockCashiers];
let users = [...mockUsers];
let vacations: any[] = [];
let vacationTypes = [...mockVacationTypes];
let transactions = [...mockTransactions];
const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

// Lane Service
export const laneService = {
  async getAll(): Promise<Lane[]> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        ///  throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/lanes`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }

      const apiData: Lane[] = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },
 async getAllAvailableLane(date: string, vacationTypeId: string ): Promise<Lane[]> {
  if (!date || !vacationTypeId) {
      return [];
    }
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        ///  throw new Error("Utilisateur non authentifié");
      }
      const response = await fetch(`${API_URL}/api/lanes/available`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({date: date, vacationTypeId: vacationTypeId}),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }

      const apiData: Lane[] = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },
  async getAllLaneByFilters(apiFilters: {
    date?: string;
    //startDate?: string;
    //endDate?: string;
    cashierId?: string;
    laneId?: string;
    vacationTypeId?: string;
  }): Promise<Lane[]> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/lanes/active`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(apiFilters),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des voies actives"
        );
      }

      const apiData: Lane[] = await response.json();
      return apiData;

    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },
  async getById(id: string): Promise<Lane | undefined> {
    await delay(200);
    return lanes.find((l) => l.id === id);
  },

  async create(data: Lane): Promise<Lane> {
    try {
      const token = localStorage.getItem("authToken");
      console.log(token);
      const response = await fetch(`${API_URL}/api/lanes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Lane = await response.json();

      const lane = {
        id: apiData.id,
        name: apiData.name,
        code: apiData.code,
        type: apiData.type,
        status: apiData.status,
        direction: apiData.direction,
      };

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async update(id: string, data: Lane): Promise<Lane> {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/lanes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Lane = await response.json();

      const lane = {
        id: apiData.id,
        name: apiData.name,
        code: apiData.code,
        type: apiData.type,
        status: apiData.status,
        direction: apiData.direction,
      };

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    lanes = lanes.filter((l) => l.id !== id);
  },

  async getLaneStatus(): Promise<LaneStatus[]> {
    const token = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/lane-status`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch lane status");
    }

    const data: LaneStatus[] = await response.json();
    return data;
  },
};

// Vehicle Category Service
export const categoryService = {
  async getAll(): Promise<VehicleCategory[]> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/vehicles/categories`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }
    return response.json();
  },

  async getById(id: string): Promise<VehicleCategory | undefined> {
    await delay(200);
    return categories.find((c) => c.id === id);
  },

  async create(
    data: Omit<VehicleCategory, "id" | "createdAt">
  ): Promise<VehicleCategory> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/vehicles/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create category");
    }
    return response.json();
  },

  async update(
    id: string,
    data: Partial<VehicleCategory>
  ): Promise<VehicleCategory> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/vehicles/categories/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to update category");
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/vehicles/categories/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete category");
    }
  },
};

// Cashier Service
export const cashierService = {
  async getAll(): Promise<Cashier[]> {
    const tokens = localStorage.getItem("authToken");
    const url = `${API_URL}/api/users/cashier`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    return response.json();
  },
  async getAllAvailableCashier(date: string, vacationTypeId: string): Promise<Cashier[]> {

    if (!date || !vacationTypeId) {
      return [];
    }
    const tokens = localStorage.getItem("authToken");
    const url = `${API_URL}/api/users/cashier/available`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
       body: JSON.stringify({date: date, vacationTypeId: vacationTypeId}),
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    const apiData: Cashier[] = await response.json();
      return apiData;
  },

  async getAllCashierByFilter(apiFilters: {
    date?: string;
    laneId?: string;
    vacationTypeId?: string;
  }): Promise<Cashier[]> {
    const tokens = localStorage.getItem("authToken");
    const url = `${API_URL}/api/users/cashier/active`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(apiFilters),
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    return response.json();
  },

  async getAllPaginate(
    page?: number,
    limit?: number
  ): Promise<{
    data: Cashier[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  }> {
    const tokens = localStorage.getItem("authToken");
    const params = new URLSearchParams();
    if (page !== undefined) params.append("page", page.toString());
    if (limit !== undefined) params.append("limit", limit.toString());
    const url = `${API_URL}/api/users/cashier/pagination${params.toString() ? "?" + params.toString() : ""}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    return response.json();
  },
  async getById(id: string): Promise<User | undefined> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      if (response.status === 404) return undefined;
      throw new Error("Failed to fetch user");
    }
    return response.json();
  },
  async resetPassword(cashierId: string): Promise<User | undefined> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/cashier/reset-pass/${cashierId}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      if (response.status === 404) return undefined;
      throw new Error("Failed to fetch user");
    }
    return response.json();
  },
  async create(data: any): Promise<Cashier> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/cashier`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create user");
    }
    return response.json();
  },

  async update(id: string, data: Partial<Cashier>): Promise<Cashier> {
    await delay(400);
    const index = cashiers.findIndex((c) => c.id === id);
    if (index === -1) throw new Error("Cashier not found");
    cashiers[index] = { ...cashiers[index], ...data };
    return cashiers[index];
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    cashiers = cashiers.filter((c) => c.id !== id);
  },
};

// User Service
export const userService = {
  async getAll(
    page?: number,
    limit?: number
  ): Promise<{
    data: Cashier[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  }> {
    const tokens = localStorage.getItem("authToken");
    const params = new URLSearchParams();
    if (page !== undefined) params.append("page", page.toString());
    if (limit !== undefined) params.append("limit", limit.toString());
    const url = `${API_URL}/api/users/pagination${params.toString() ? "?" + params.toString() : ""}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    return response.json();
  },

  async create(data: any): Promise<User> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create user");
    }
    return response.json();
  },

  async update(id: string, data: Partial<User>): Promise<User> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to update user");
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete user");
    }
  },
};

export const roleService = {
  async getAll(): Promise<Role[]> {
    const tokens = localStorage.getItem("authToken");
    const url = `${API_URL}/api/roles`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    return response.json();
  },

  async getById(id: string): Promise<User | undefined> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      if (response.status === 404) return undefined;
      throw new Error("Failed to fetch user");
    }
    return response.json();
  },

  async create(
    data: Omit<User, "id" | "createdAt" | "updatedAt">
  ): Promise<User> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create user");
    }
    return response.json();
  },

  async update(id: string, data: Partial<User>): Promise<User> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to update user");
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete user");
    }
  },
};

// Vacation Type Service
export const vacationTypeService = {
  async getAll(): Promise<VacationType[]> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/types`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch vacation types");
    }
    return response.json();
  },

  async create(
    data: Omit<VacationType, "id" | "createdAt">
  ): Promise<VacationType> {
    await delay(400);
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/types`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create vacation type");
    }
    return response.json();
  },

  async update(id: string, data: Partial<VacationType>): Promise<VacationType> {
    await delay(400);
    const tokens = localStorage.getItem("authToken");

    const response = await fetch(`${API_URL}/api/sessions/types/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to update vacation type");
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    const tokens = localStorage.getItem("authToken");

    const response = await fetch(`${API_URL}/api/sessions/types/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete vacation type");
    }
  },
};

// Vacation Service
export const vacationService = {
  async getAll(): Promise<Vacation[]> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/sessions-all-close`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch vacation");
    }
    return response.json();
  },

  async getActive(): Promise<Vacation[]> {
    await delay(300);
    return vacations
      .filter((v) => v.status === "active")
      .map((v) => ({
        ...v,
        vacationType: vacationTypes.find((vt) => vt.id === v.vacationTypeId),
        lane: lanes.find((l) => l.id === v.laneId),
        cashier: cashiers.find((c) => c.id === v.caissierId),
      }));
  },

  async getActiveByCashier(cashierId: string): Promise<Vacation | undefined> {
    await delay(300);

    const tokens = localStorage.getItem("authToken");
    const response = await fetch(
      `${API_URL}/api/sessions/get-cashier-id/${cashierId}`,
      {
        headers: {
          Authorization: `Bearer ${tokens}`,
        },
      }
    );
    if (!response.ok) {
      throw new Error("Failed to fetch vacation types");
    }
    return response.json();
  },

  async getSessionVacationByLane(
    laneId: string
  ): Promise<VacationSessionResponseLogDTO> {
    const response = await fetch(`${API_URL}/api/sessions/get-lane/${laneId}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur API: ${response.status}`);
    }

    return await response.json();
  },

  async create(data: any): Promise<Vacation> {
    await delay(400);

    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create vacation type");
    }
    return response.json();
  },

  async close(
    id: string,
    closingBalance: number,
    notes?: string
  ): Promise<Vacation> {
    await delay(400);
    const index = vacations.findIndex((v) => v.id === id);
    if (index === -1) throw new Error("Vacation not found");

    vacations[index] = {
      ...vacations[index],
      status: "closed",
      endDatetime: new Date(),
      closingBalance,
      notes,
      updatedAt: new Date(),
    };

    return vacations[index];
  },

  async getScheduledss(): Promise<Vacation[]> {
    await delay(300);
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/sessions-all-close`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch vacation");
    }
    return response.json();
  },

  async getScheduled(
    page?: number,
    limit?: number,
    status?: string,
    laneId?: string,
    caissierId?: string,
    vacationTypeId?: string,
    startDate?: string,
    search?: string
  ): Promise<{
    data: Vacation[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  }> {
    const tokens = localStorage.getItem("authToken");
    const params = new URLSearchParams();
    if (page !== undefined) params.append("page", page.toString());
    if (limit !== undefined) params.append("limit", limit.toString());
    if (status !== undefined) params.append("status", status);
    if (laneId !== undefined) params.append("laneId", laneId);
    if (caissierId !== undefined) params.append("caissierId", caissierId);
    if (vacationTypeId !== undefined)
      params.append("vacationTypeId", vacationTypeId);
    if (startDate !== undefined) params.append("startDate", startDate);
    if (search !== undefined) params.append("search", search);
    const url = `${API_URL}/api/sessions/sessions-vacation${params.toString() ? "?" + params.toString() : ""}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch scheduled vacations");
    }
    return response.json();
  },

  async getById(id: string): Promise<Vacation> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/${id}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch vacation");
    }
    return response.json();
  },

  async update(id: string, data: Partial<Vacation>): Promise<Vacation> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to update vacation");
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/sessions/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete vacation");
    }
  },
};

// Transaction Service
export const transactionService = {
  async getAll(filters?: ReportFilters): Promise<Transaction[]> {
    await delay(300);
    let filtered = [...transactions];

    if (filters) {
      if (filters.laneId) {
        filtered = filtered.filter((t) => t.laneId === filters.laneId);
      }
      if (filters.cashierId) {
        filtered = filtered.filter((t) => t.cashierId === filters.cashierId);
      }
      if (filters.vacationId) {
        filtered = filtered.filter((t) => t.vacationId === filters.vacationId);
      }
      if (filters.vehicleCategoryId) {
        filtered = filtered.filter(
          (t) => t.vehicleCategoryId === filters.vehicleCategoryId
        );
      }
      if (filters.paymentMethod) {
        filtered = filtered.filter(
          (t) => t.paymentMethod === filters.paymentMethod
        );
      }
    }

    return filtered;
  },

  async getAllTransactionByFilters(transactionFilters: {
    date?: string;
    cashierId?: string;
    laneId?: string;
    vacationTypeId?: string;
    vehicleCategoryId?: string;
    mode?: string;
    priceMIn?: number;
    priceMax?: number;
    page?: number;
    size?: number;
  }): Promise<TransactionPage> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/reports/passages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(transactionFilters),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ||
          "Erreur lors de la récupération des voies actives"
        );
      }

      const transactionData /* : Transaction[] */ = await response.json();
      return transactionData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async getSessionReportView(): Promise<SessionReport[]> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/reports/sessions`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ||
          "Erreur lors de la récupération des voies actives"
        );
      }

      const transactionData /* : Transaction[] */ = await response.json();
      return transactionData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async getSessionReports(page = 0, size = 10, sessionId?: string, voie?: string, caissier?: string, date?: string) {

    const params = new URLSearchParams();

    if (page !== undefined) params.append("page", page.toString());
    if (size !== undefined) params.append("size", size.toString());
    if (sessionId !== undefined && sessionId !== "") params.append("sessionId", sessionId);
    if (voie !== undefined && voie !== "") params.append("voie", voie);
    if (caissier !== undefined && caissier !== "") params.append("caissier", caissier);
    if (date !== undefined && date !== "") params.append("date", date);

    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }

    const res = await fetch(
      `${API_URL}/api/reports/sessions/paginate?${params}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) throw new Error("Failed to fetch");

    return res.json();
  },

  async create(
    data: Omit<Transaction, "id" | "createdAt" | "ticketNumber">
  ): Promise<Transaction> {
    const body = {
      laneId: data.laneId,
      sessionId: data.vacationId,
      caissierId: data.cashierId,
      categoryId: data.vehicleCategoryId,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      plateNumber: data.paymentMethod,
      imageUrl: data.imageUrl,
      status: data.status,
      mode: data.mode,
      timestamp: data.timestamp,
      autoDetectCategoryId: data.autoDetectCategoryId
    };

    const urlMode = data.mode == "automatic" ? "auto" : "manual";
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/passages/${urlMode}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error("Failed to create vacation type");
    }
    return response.json();
  },

  async synchAfterServerIsAvaible(
    data: Omit<Transaction, "id" | "createdAt" | "ticketNumber">
  ): Promise<Transaction> {
    const body = {
      laneId: data.laneId,
      sessionId: data.vacationId,
      caissierId: data.cashierId,
      categoryId: data.vehicleCategoryId,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      plateNumber: data.paymentMethod,
      imageUrl: "",
      status: data.status,
      timestamp: data.timestamp,
    };

    const urlMode = data.mode == "automatic" ? "auto" : "manual";
    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/passages/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error("Failed to create vacation type");
    }
    return response.json();
  },
  async getRecent(limit: number = 10): Promise<Transaction[]> {
    await delay(300);
    return transactions.slice(0, limit);
  },
};

// Dashboard Service
export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    await delay(500);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTransactions = transactions.filter((t) => t.timestamp >= today);

    const totalRevenue = todayTransactions.reduce(
      (sum, t) => sum + t.amount,
      0
    );
    const totalTransactions = todayTransactions.length;
    const activeLanes = lanes.filter((l) => l.status === "active").length;
    const activeVacations = vacations.filter(
      (v) => v.status === "active"
    ).length;

    // Revenue by category
    const revenueByCategory = categories.map((cat) => {
      const catTransactions = todayTransactions.filter(
        (t) => t.vehicleCategoryId === cat.id
      );
      return {
        categoryId: cat.id,
        categoryName: cat.label,
        amount: catTransactions.reduce((sum, t) => sum + t.amount, 0),
        count: catTransactions.length,
      };
    });

    // Revenue by lane
    const revenueByLane = lanes.map((lane) => {
      const laneTransactions = todayTransactions.filter(
        (t) => t.laneId === lane.id
      );
      return {
        laneId: lane.id,
        laneName: lane.name,
        amount: laneTransactions.reduce((sum, t) => sum + t.amount, 0),
        count: laneTransactions.length,
      };
    });

    // Revenue by hour
    const revenueByHour = Array.from({ length: 24 }, (_, hour) => {
      const hourTransactions = todayTransactions.filter(
        (t) => t.timestamp.getHours() === hour
      );
      return {
        hour,
        amount: hourTransactions.reduce((sum, t) => sum + t.amount, 0),
        count: hourTransactions.length,
      };
    });

    return {
      totalRevenue,
      totalTransactions,
      activeLanes,
      activeVacations,
      revenueByCategory,
      revenueByLane,
      revenueByHour,
    };
  },
};

// Report Service
export const reportService = {


  async getSessionCoupon(filters: {
    date?: string,
    cashierId?: string;
    laneId?: string;
    vacationTypeId?: string;
  }
  ): Promise<CashierReport> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/reports/coupons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(filters),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des voies actives"
        );
      }

      const report: CashierReport = await response.json();
      console.log(report)
      return report;

    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }


  },

  async downloadData(filters: {
    date?: string,
    cashierId?: string;
    laneId?: string;
    vacationTypeId?: string;
    vehicleCategoryId?: string;
    mode?: string;
    priceMIn?: number,
    priceMax?: number,
    page?: number,
    size?: number,
  }
  ): Promise<string> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/reports/passages/download`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(filters),
      });

      const blob = await response.blob();
      console.log(blob);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "passages.xlsx";
      link.click();
      return "";

    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }

  },

};

// Settlement Service
export const settlementService = {

  async getAll(
    page?: number,
    limit?: number,
    status?: string,
    sessionId?: string,
    reconciledBy?: string,
  ): Promise<{
    data: Settlement[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  }> {
    const tokens = localStorage.getItem("authToken");
    const params = new URLSearchParams();
    if (page !== undefined) params.append("page", page.toString());
    if (limit !== undefined) params.append("limit", limit.toString());
    if (status !== undefined) params.append("status", status);
    if (reconciledBy !== undefined) params.append("reconciledBy", reconciledBy);
    if (sessionId !== undefined) params.append("sessionId", sessionId);
    const url = `${API_URL}/api/redditions/settlements/paginate${params.toString() ? "?" + params.toString() : ""}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch scheduled vacations");
    }
    return response.json();
  },

  async getPending(): Promise<Settlement[]> {
    await delay(300);
    return mockSettlements.filter((s) => s.status === "close");
  },

  async getStats(): Promise<any> {
    await delay(300);
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }

    const response = await fetch(`${API_URL}/api/redditions/stats`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.message || "Erreur lors de la récupération des sites"
      );
    }

    return response.json();

  },


  async getById(id: string): Promise<SettlementDetail | undefined> {
    const token = localStorage.getItem("authToken");

    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }

    const response = await fetch(`${API_URL}/api/redditions/detail/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.message || "Erreur lors de la récupération des sites"
      );
    }

    return response.json();
  },

  async create(data: {
    vacationId: string;
    cashCount: CashCount;
    cashierDeclaration: CashierDeclaration;
    percepteurRemarks?: string;
  }): Promise<ReponseSaveSettlement> {
    await delay(400);


    // Calculate declared revenue from cash count


    const body = {
      sessionId: data.vacationId,
      note10000: data.cashCount.bills.b10000,
      note5000: data.cashCount.bills.b5000,
      note2000: data.cashCount.bills.b2000,
      note1000: data.cashCount.bills.b1000,
      note500: data.cashCount.bills.b500,
      piece100: data.cashCount.coins.c100,
      piece200: data.cashCount.coins.c200,
      piece50: data.cashCount.coins.c50,
      piece25: data.cashCount.coins.c25,
      piece10: data.cashCount.coins.c10,
      piece5: data.cashCount.coins.c5,
      declaredTotal: data.cashierDeclaration.totalAmount,
      notes: data.cashierDeclaration.observations,
      cashAmount: data.cashierDeclaration.totalAmount,
      cardAmount: data.cashCount.cards,
      electronicAmount: data.cashCount.checks


    };

    const tokens = localStorage.getItem("authToken");
    const response = await fetch(`${API_URL}/api/redditions/save`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error("Failed to create vacation type");
    }
    return response.json();

  },

  async approve(id: string, approvedBy: string): Promise<Settlement> {
    await delay(400);
    const index = mockSettlements.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Settlement not found");

    mockSettlements[index] = {
      ...mockSettlements[index],
      status: "approved",
      approvedBy,
      approvedAt: new Date(),
    };

    return mockSettlements[index];
  },

  async dispute(id: string, notes: string): Promise<Settlement> {
    await delay(400);
    const index = mockSettlements.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Settlement not found");

    mockSettlements[index] = {
      ...mockSettlements[index],
      status: "disputed",
      notes,
    };

    return mockSettlements[index];
  },
};

// Site Service
export const siteService = {
  async getAll(): Promise<Site[]> {
    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/tolls`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }

      const apiData: Site[] = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async getById(id: string): Promise<Site | undefined> {
    await delay(200);
    return sites.find((l) => l.id === id);
  },

  async create(data: Site): Promise<Site> {
    try {
      const tokens = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/tolls`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Site = await response.json();

      const site = {
        id: apiData.id,
        name: apiData.name,
        code: apiData.code,
      };

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async update(id: string, data: Partial<Site>): Promise<Site> {
    try {
      const tokens = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/tolls/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Site = await response.json();

      const site = {
        id: apiData.id,
        name: apiData.name,
        code: apiData.code,
      };

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    sites = sites.filter((l) => l.id !== id);
  },
};
// Hardware Service
export const hardwareService = {
  async getAll(): Promise<Hardware[]> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/hardwares`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }

      const apiData: Hardware[] = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async getById(id: string): Promise<Hardware> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }

      const response = await fetch(`${API_URL}/api/hardwares/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }

      const apiData: Hardware = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async create(data: {

  }): Promise<Hardware> {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/hardwares`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Hardware = await response.json();

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async update(id: string, data: {
    name: string,
    laneId: string,
    ip: string,
    protocol: string,
    config: string,
  }): Promise<Hardware> {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/hardwares/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      const apiData: Hardware = await response.json();

      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    lanes = lanes.filter((l) => l.id !== id);
  },

  async getMonitoringStats(): Promise<{}> {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Utilisateur non authentifié");
      }
      const response = await fetch(`${API_URL}/api/hardwares/monitoring/stats`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Erreur lors de la récupération des sites"
        );
      }
      const apiData: {} = await response.json();
      return apiData;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion");
    }
  },
};



function getEmptyCashCount(): CashCount {
  return {
    bills: {
      b10000: 0,
      b5000: 0,
      b2000: 0,
      b1000: 0,
      b500: 0,
    },
    coins: { c200:0,c100: 0, c50: 0, c25: 0, c10: 0, c5: 0 },
    checks: 0,
    cards: 0,
  };
}

function getEmptyCashierDeclaration(): CashierDeclaration {
  return {
    totalAmount: 0,
    observations: "",
    amountRemitted: 0,
    amountMissing: 0,
  };
}
