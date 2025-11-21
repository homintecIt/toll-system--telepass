import { MenuItem, RolePermissions, UserRole } from "@/types";
import { mockMenuItems, mockRolePermissions } from "./mockData";

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

const mapApiRoleNameToUserRole = (name: string): UserRole | null => {
  switch (name.toUpperCase()) {
    case "ADMIN":
      return "admin";
   
    default:
      return name as UserRole;
  }
};

interface ApiMenu {
  id: string;
  title: string;
  path: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateMenuPayload {
  title: string;
  path: string;
  icon: string;
  description: string;
}

interface ApiMenuCreateResponse {
  id: string;
  name?: string;
  title?: string;
  path: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiRole {
  id: string;
  name: string;
  menus: ApiMenu[];
  createdAt: string;
  updatedAt: string;
}

interface ApiRoleOnly {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

const roleMeta = new Map<
  UserRole,
  {
    id: string;
    apiName: string;
  }
>();

const mapApiRoleToRolePermissions = (apiRole: ApiRole): RolePermissions | null => {
  const userRole = mapApiRoleNameToUserRole(apiRole.name);
  if (!userRole) {
    return null;
  }

  roleMeta.set(userRole, { id: apiRole.id, apiName: apiRole.name });

  const allowedMenus = apiRole.menus.map((menu) => menu.id);

  const basePermissions =
    mockRolePermissions.find((rp) => rp.role === userRole)?.permissions || [];

  return {
    role: userRole,
    allowedMenus,
    permissions: basePermissions,
  };
};

// Role Permissions Service
export const rolePermissionsService = {
  async getMenuItems(): Promise<MenuItem[]> {
    const tokens = localStorage.getItem("authToken");
    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

    try {
      const response = await fetch(`${baseUrl}/api/menus`, {
        headers: {
          ...(tokens ? { Authorization: `Bearer ${tokens}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch menus");
      }

      const apiMenus: ApiMenu[] = await response.json();

      return apiMenus.map((menu) => ({
        id: menu.id,
        title: menu.title,
        path: menu.path,
        icon: "FileText",
        description: menu.description,
        category: "Menu",
      }));
    } catch (error) {
      console.error("Error fetching menus from API:", error);
      await delay(300);
      return mockMenuItems;
    }
  },

  async createMenus(menus: CreateMenuPayload[]): Promise<MenuItem[]> {
    const tokens = localStorage.getItem("authToken");
    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

    const response = await fetch(`${baseUrl}/api/menus/bulk-create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(tokens ? { Authorization: `Bearer ${tokens}` } : {}),
      },
      body: JSON.stringify(menus),
    });

    if (!response.ok) {
      throw new Error("Failed to create menus");
    }

    const apiMenus: ApiMenuCreateResponse[] = await response.json();

    return apiMenus.map((menu, index) => {
      const source = menus[index];

      const title = menu.title ?? menu.name ?? source?.title ?? "Nouveau menu";
      const path = menu.path ?? source?.path ?? "";

      return {
        id: menu.id,
        title,
        path,
        icon: source?.icon ?? "FileText",
        description:
          menu.description ??
          source?.description ??
          (path || ""),
        category: "Menu",
      };
    });
  },

  async getAll(): Promise<RolePermissions[]> {
    const tokens = localStorage.getItem("authToken");
    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

    try {
      const response = await fetch(`${baseUrl}/api/roles`, {
        headers: {
          ...(tokens ? { Authorization: `Bearer ${tokens}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch role permissions");
      }

      const apiRoles: ApiRole[] = await response.json();
      roleMeta.clear();

      return apiRoles
        .map((apiRole) => mapApiRoleToRolePermissions(apiRole))
        .filter((rp): rp is RolePermissions => rp !== null);
    } catch (error) {
      console.error("Error fetching role permissions from API:", error);
      return mockRolePermissions;
    }
  },

  async getByRole(role: UserRole): Promise<RolePermissions | undefined> {
    const all = await rolePermissionsService.getAll();
    return all.find((rp) => rp.role === role);
  },

  async createRole(name: string): Promise<RolePermissions> {
    const tokens = localStorage.getItem("authToken");
    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

    const payload = { name };

    const response = await fetch(`${baseUrl}/api/roles/role-only`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(tokens ? { Authorization: `Bearer ${tokens}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to create role");
    }

    const apiRoleOnly: ApiRoleOnly = await response.json();
    const mapped = mapApiRoleToRolePermissions({
      ...apiRoleOnly,
      menus: [],
    });

    if (!mapped) {
      throw new Error("Failed to map created role");
    }

    return mapped;
  },

  async update(
    role: UserRole,
    data: RolePermissions
  ): Promise<RolePermissions> {
    const tokens = localStorage.getItem("authToken");
    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

    const meta = roleMeta.get(role);
    if (!meta) {
      throw new Error("Role metadata not found. Load roles before updating.");
    }

    const payload = {
      name: meta.apiName,
      menuIds: data.allowedMenus,
    };

    const response = await fetch(`${baseUrl}/api/roles/${meta.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(tokens ? { Authorization: `Bearer ${tokens}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to update role menus");
    }

    const updatedApiRole: ApiRole = await response.json();
    const updated = mapApiRoleToRolePermissions(updatedApiRole);
    if (!updated) {
      throw new Error("Failed to map updated role from API");
    }

    return updated;
  },
};
