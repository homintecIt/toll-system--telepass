import { MenuItem, RolePermissions, UserRole } from "@/types";
import { mockMenuItems, mockRolePermissions } from "./mockData";

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Role Permissions Service
export const rolePermissionsService = {
  async getMenuItems(): Promise<MenuItem[]> {
    await delay(300);
    return mockMenuItems;
  },

  async getAll(): Promise<RolePermissions[]> {
    await delay(300);
    return mockRolePermissions;
  },

  async getByRole(role: UserRole): Promise<RolePermissions | undefined> {
    await delay(200);
    return mockRolePermissions.find((rp) => rp.role === role);
  },

  async update(
    role: UserRole,
    data: RolePermissions
  ): Promise<RolePermissions> {
    await delay(400);
    const index = mockRolePermissions.findIndex((rp) => rp.role === role);
    if (index === -1) throw new Error("Role permissions not found");
    mockRolePermissions[index] = data;
    return data;
  },
};
