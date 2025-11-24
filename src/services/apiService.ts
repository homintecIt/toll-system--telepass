import {
  Lane,
  VehicleCategory,
  Cashier,
  User,
  Vacation,
  VacationType,
  Transaction,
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

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let categories = [...mockVehicleCategories];
let cashiers = [...mockCashiers];
let users = [...mockUsers];
let vacations = [...mockVacations];
let vacationTypes = [...mockVacationTypes];
let transactions = [...mockTransactions];
const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

// Lane Service
export const laneService = {
  async getAll(): Promise<Lane[]> {
     try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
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

    async getAllLaneByFilters(apiFilters: {
    date?: string;
    cashierId?: string;
    laneId?: string;
    vacationTypeId?: string;
  }): Promise<Lane[]> {
    console.log(apiFilters)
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
     try {
    const token = localStorage.getItem("authToken");
   console.log(token)
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }
  
    const response = await fetch(`${API_URL}/api/lanes/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erreur lors de la récupération des sites");
    }

    const apiData: Lane = await response.json();
    return apiData;

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur de connexion");
  }
   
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

  async update(id: string, data: Partial<Lane>): Promise<Lane> {
    try{

    const tokens = localStorage.getItem("authToken");
      const response = await fetch(`${API_URL}/api/lanes/${id}`, {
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

      const apiData: Lane = await response.json();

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
   
  },

  async getLaneStatus() {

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
    const responseData = response.json();
    console.log("response",responseData)
    return responseData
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
    const responseData = response.json();
    return responseData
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
      method: "GET",
      headers: {
       "Content-Type": "application/json",
        Authorization: `Bearer ${tokens}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch vacation types");
    }
    const responseData = response.json();
    console.log("res type",responseData)
    return  responseData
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
    try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }
  
    const response = await fetch(`${API_URL}/api/sessions`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erreur lors de la récupération des sites");
    }

    const apiData: Vacation[] = await response.json();
    return apiData;

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur de connexion");
  }
  },

  async getActive(): Promise<Vacation[]> {
    try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }
  
    const response = await fetch(`${API_URL}/api/sessions`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erreur lors de la récupération des sites");
    }

    const apiData: Vacation[] = await response.json();
    console.log("apiidata",apiData)
    return apiData;

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur de connexion");
  }
  },

  async getActiveByCashier(cashierId: string): Promise<Vacation | undefined> {
     try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }
  
    const response = await fetch(`${API_URL}/api/sesssions`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erreur lors de la récupération des sites");
    }

    const apiData: Vacation = await response.json();
    return apiData;

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur de connexion");
  }
  },
 async getActiveByDate(date: string): Promise<Vacation[] | undefined> {
     try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      throw new Error("Utilisateur non authentifié");
    }
  
    const response = await fetch(`${API_URL}/api/sesssions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erreur lors de la récupération des sites");
    }

    const apiData: Vacation[] = await response.json();
    return apiData;

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur de connexion");
  }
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
      endTime: new Date(),
      closingBalance,
      notes,
      updatedAt: new Date(),
    };

    return vacations[index];
  },

  async getScheduledss(): Promise<Vacation[]> {
    await delay(300);
    return vacations
      .filter((v) => v.status === "scheduled")
      .map((v) => ({
        ...v,
        vacationType: vacationTypes.find((vt) => vt.id === v.vacationTypeId),
      //  lane: lanes.find((l) => l.id === v.laneId),
        cashier: cashiers.find((c) => c.id === v.cashierId),
      }));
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
      if (filters.startDate) {
        filtered = filtered.filter((t) => t.timestamp >= filters.startDate!);
      }
      if (filters.endDate) {
        filtered = filtered.filter((t) => t.timestamp <= filters.endDate!);
      }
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

  async create(
    data: Omit<Transaction, "id" | "createdAt" | "ticketNumber">
  ): Promise<Transaction> {
    await delay(400);
    const newTransaction: Transaction = {
      ...data,
      id: `t${transactions.length + 1}`,
      ticketNumber: `TKT${Date.now()}${transactions.length}`,
      createdAt: new Date(),
    };
    transactions.unshift(newTransaction);

    // Update vacation revenue
    const vacationIndex = vacations.findIndex((v) => v.id === data.vacationId);
    if (vacationIndex !== -1) {
      vacations[vacationIndex].totalRevenue =
        (vacations[vacationIndex].totalRevenue || 0) + data.amount;
      vacations[vacationIndex].transactionCount =
        (vacations[vacationIndex].transactionCount || 0) + 1;
    }

    return newTransaction;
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
  async getCashierReport(
    date:string,
    cashierId: string,
    filters: ReportFilters
  ): Promise<CashierReport> {
    await delay(600);

    const cashier = cashiers.find((c) => c.id === cashierId);
    if (!cashier) throw new Error("Cashier not found");

    const cashierTransactions = await transactionService.getAll({
      ...filters,
      cashierId,
    });
    const cashierVacations = vacations.filter((v) => v.cashierId === cashierId);

    const totalRevenue = cashierTransactions.reduce(
      (sum, t) => sum + t.amount,
      0
    );
    const totalTransactions = cashierTransactions.length;

    // By category
    const byCategory = categories
      .map((cat) => ({
        category: cat,
        amount: cashierTransactions
          .filter((t) => t.vehicleCategoryId === cat.id)
          .reduce((sum, t) => sum + t.amount, 0),
        count: cashierTransactions.filter((t) => t.vehicleCategoryId === cat.id)
          .length,
      }))
      .filter((item) => item.count > 0);

    // By payment method
    const byPaymentMethod = [
      { method: "cash", amount: 0, count: 0 },
      { method: "card", amount: 0, count: 0 },
      { method: "electronic", amount: 0, count: 0 },
      { method: "subscription", amount: 0, count: 0 },
    ];

    cashierTransactions.forEach((t) => {
      const methodIndex = byPaymentMethod.findIndex(
        (pm) => pm.method === t.paymentMethod
      );
      if (methodIndex !== -1) {
        byPaymentMethod[methodIndex].amount += t.amount;
        byPaymentMethod[methodIndex].count += 1;
      }
    });

    return {
      cashier,
      period: {
        start: filters.startDate || new Date(),
        end: filters.endDate || new Date(),
      },
      totalRevenue,
      totalTransactions,
      vacations: [],
      byCategory,
      byPaymentMethod: byPaymentMethod.filter((pm) => pm.count > 0),
    };
  },
};

// Settlement Service
export const settlementService = {
  async getAll(): Promise<Settlement[]> {
    await delay(300);
    // Get all settlements from mock data
    return mockSettlements;
  },

  async getPending(): Promise<Settlement[]> {
    await delay(300);
    return mockSettlements.filter((s) => s.status === "pending");
  },

  async getById(id: string): Promise<SettlementDetail | undefined> {
    await delay(300);
    const settlement = mockSettlements.find((s) => s.id === id);
    if (!settlement) return undefined;

    // Build detailed settlement
    const vacation = vacations.find((v) => v.id === settlement.vacationId);
    const vacationTransactions = transactions.filter(
      (t) => t.vacationId === settlement.vacationId
    );

    // Group by category
    const transactionsByCategory = categories
      .map((cat) => {
        const catTransactions = vacationTransactions.filter(
          (t) => t.vehicleCategoryId === cat.id
        );
        return {
          category: cat,
          count: catTransactions.length,
          amount: catTransactions.reduce((sum, t) => sum + t.amount, 0),
        };
      })
      .filter((item) => item.count > 0);

    // Group by payment method
    const paymentMethods = ["cash", "card", "electronic", "subscription"];
    const transactionsByPaymentMethod = paymentMethods
      .map((method) => {
        const methodTransactions = vacationTransactions.filter(
          (t) => t.paymentMethod === method
        );
        return {
          method,
          count: methodTransactions.length,
          amount: methodTransactions.reduce((sum, t) => sum + t.amount, 0),
        };
      })
      .filter((item) => item.count > 0);

    return {
      ...settlement,
      vacation,
      cashier: cashiers.find((c) => c.id === settlement.cashierId),
      cashCount: mockCashCounts[settlement.id] || getEmptyCashCount(),
      cashierDeclaration:
        mockCashierDeclarations[settlement.id] || getEmptyCashierDeclaration(),
      transactionsByCategory,
      transactionsByPaymentMethod,
      qrCode: `SETTLEMENT-${settlement.id}`,
    };
  },

  async create(data: {
    vacationId: string;
    cashCount: CashCount;
    cashierDeclaration: CashierDeclaration;
    percepteurRemarks?: string;
  }): Promise<Settlement> {
    await delay(400);

    const vacation = vacations.find((v) => v.id === data.vacationId);
    if (!vacation) throw new Error("Vacation not found");

    const vacationTransactions = transactions.filter(
      (t) => t.vacationId === data.vacationId
    );
    const systemRevenue = vacationTransactions.reduce(
      (sum, t) => sum + t.amount,
      0
    );

    // Calculate declared revenue from cash count
    const billsTotal =
      data.cashCount.bills.b10000 * 100 +
      data.cashCount.bills.b5000 * 50 +
      data.cashCount.bills.b2000 * 20 +
      data.cashCount.bills.b1000 * 10 +
      data.cashCount.bills.b500 * 5 +
      data.cashCount.bills.b200 * 2 +
      data.cashCount.bills.b100 * 1;

    const coinsTotal =
      data.cashCount.coins.c100 * 1 +
      data.cashCount.coins.c50 * 0.5 +
      data.cashCount.coins.c25 * 0.25 +
      data.cashCount.coins.c10 * 0.1 +
      data.cashCount.coins.c5 * 0.05 +
      data.cashCount.coins.c1 * 0.01;

    const declaredRevenue =
      billsTotal + coinsTotal + data.cashCount.checks + data.cashCount.cards;

    const newSettlement: Settlement = {
      id: `s${mockSettlements.length + 1}`,
      vacationId: data.vacationId,
      vacation,
      cashierId: vacation.cashierId,
      cashier: cashiers.find((c) => c.id === vacation.cashierId),
      systemRevenue,
      declaredRevenue,
      difference: declaredRevenue - systemRevenue,
      status: "pending",
      createdAt: new Date(),
      notes: data.percepteurRemarks,
    };

    mockSettlements.push(newSettlement);
    mockCashCounts[newSettlement.id] = data.cashCount;
    mockCashierDeclarations[newSettlement.id] = data.cashierDeclaration;

    return newSettlement;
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
    return ;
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
      b200: 0,
      b100: 0,
    },
    coins: { c100: 0, c50: 0, c25: 0, c10: 0, c5: 0, c1: 0 },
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
