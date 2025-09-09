import { apiClient } from "@/lib/apiClient";
import { Role } from "@prisma/client";

const BASE_URL = "/api/admin/roles";

// Standard API response type
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// Role data for create/update
interface RoleInput {
  name: string;
  permissionIds?: number[];
}

export const roleService = {
  // Get all roles
  async getAll(): Promise<ApiResponse<Role[]>> {
    return apiClient<ApiResponse<Role[]>>(BASE_URL);
  },

  // Get a single role by ID
  async getById(id: number): Promise<ApiResponse<Role>> {
    return apiClient<ApiResponse<Role>>(`${BASE_URL}/${id}`);
  },

  // Create a new role
  async create(data: RoleInput): Promise<ApiResponse<Role>> {
    return apiClient<ApiResponse<Role>>(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },

  // Update an existing role
  async update(id: number, data: RoleInput): Promise<ApiResponse<Role>> {
    return apiClient<ApiResponse<Role>>(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },

  // Delete a role by ID
  async remove(id: number): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
  },
};
